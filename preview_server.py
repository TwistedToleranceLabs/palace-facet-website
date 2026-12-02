"""Local concept server. No credentials; inquiry delivery uses the existing public Palace API."""
from __future__ import annotations

import argparse
import collections
import functools
import http.client
import ipaddress
import json
import pathlib
import re
import socket
import ssl
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
import uuid
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

ROOT = pathlib.Path(__file__).resolve().parent
PUBLIC_ORIGIN = "https://www.palacefacet.com"
MAX_PAGE = 1_000_000
PROBES = threading.BoundedSemaphore(3)
RATES: dict[str, collections.deque] = collections.defaultdict(collections.deque)
RATE_LOCK = threading.Lock()


def safe_target(raw: str):
    value = str(raw).strip()
    if not value or len(value) > 2048 or any(ord(c) < 32 for c in value):
        raise ValueError("Enter a public website address.")
    if "://" not in value:
        value = "https://" + value
    url = urllib.parse.urlsplit(value)
    if url.scheme not in ("http", "https") or url.username or url.password:
        raise ValueError("Use a public HTTP or HTTPS website without login details.")
    host = (url.hostname or "").rstrip(".").encode("idna").decode("ascii")
    if not host or host == "localhost" or host.endswith((".localhost", ".local", ".internal", ".test", ".invalid")):
        raise ValueError("Only public websites can be checked.")
    port = url.port or (443 if url.scheme == "https" else 80)
    if port != (443 if url.scheme == "https" else 80):
        raise ValueError("Use the standard HTTP or HTTPS website address.")
    addresses = socket.getaddrinfo(host, port, type=socket.SOCK_STREAM)
    if not addresses:
        raise ValueError("That website could not be found.")
    for address in addresses:
        ip = ipaddress.ip_address(address[4][0])
        if not ip.is_global or (ip.version == 6 and ip.ipv4_mapped and not ip.ipv4_mapped.is_global):
            raise ValueError("Only public websites can be checked.")
    # Pin the actual socket to an address already validated. Fetching does not resolve DNS again.
    return url, host, port, addresses[0][4]


def fetch_page(raw: str):
    current = raw
    deadline = time.monotonic() + 15
    for _ in range(4):
        url, host, port, address = safe_target(current)
        timeout = max(1, min(6, deadline - time.monotonic()))
        if time.monotonic() >= deadline:
            raise TimeoutError("Website check timed out.")
        connection = http.client.HTTPConnection(host, port, timeout=timeout)
        sock = socket.create_connection(address[:2], timeout=timeout)
        if url.scheme == "https":
            sock = ssl.create_default_context().wrap_socket(sock, server_hostname=host)
        connection.sock = sock
        try:
            target = urllib.parse.urlunsplit(("", "", url.path or "/", url.query, ""))
            connection.request("GET", target, headers={"Host": host, "User-Agent": "PalaceFacet-PageFoundations/1.0", "Accept": "text/html", "Accept-Encoding": "identity"})
            response = connection.getresponse()
            if response.status in (301, 302, 303, 307, 308):
                location = response.getheader("Location")
                if not location:
                    raise ValueError("The website redirected without a destination.")
                current = urllib.parse.urljoin(url.geturl(), location)
                continue
            if response.status >= 400:
                return None, url.geturl(), response.status
            if "text/html" not in response.getheader("Content-Type", "").lower():
                raise ValueError("Enter a website page, not a file or image.")
            chunks, size = [], 0
            while size <= MAX_PAGE:
                if time.monotonic() >= deadline:
                    raise TimeoutError("Website check timed out.")
                sock.settimeout(max(.1, min(3, deadline - time.monotonic())))
                chunk = response.read(min(16_384, MAX_PAGE + 1 - size))
                if not chunk:
                    break
                chunks.append(chunk)
                size += len(chunk)
            if size > MAX_PAGE:
                raise ValueError("This page is too large for the quick check. Request a personal review instead.")
            return b"".join(chunks).decode("utf-8", errors="replace"), url.geturl(), response.status
        finally:
            connection.close()
    raise ValueError("Too many redirects. Request a personal review instead.")


def analyze_page(html: str | None, url: str, status: int):
    if html is None or re.search(r"cf-browser-verification|challenges.cloudflare.com|just a moment\.\.\.", html, re.I):
        return {"score": None, "passed": 0, "total": 8, "note": f"The site returned HTTP {status} or blocked an automated look. We will not invent a score.", "findings": []}
    checks = [
        (url.startswith("https://"), "The final page is not using HTTPS."),
        (bool(re.search(r"<title\b[^>]*>\s*[^<\s]", html, re.I)), "No page title found in the returned HTML."),
        (bool(re.search(r"<meta\b(?=[^>]*\bname=[\"']description[\"'])(?=[^>]*\bcontent=[\"'][^\"']+)[^>]*>", html, re.I)), "No search description found in the returned HTML."),
        (bool(re.search(r"<meta\b[^>]*name=[\"']viewport[\"']", html, re.I)), "No mobile viewport declaration found."),
        (bool(re.search(r"<h1\b", html, re.I)), "No main heading found in the returned HTML."),
        (bool(re.search(r"<meta\b[^>]*(?:property|name)=[\"']og:(?:title|image)[\"']", html, re.I)), "No title or image for social sharing found."),
        (bool(re.search(r"<script\b[^>]*type=[\"']application/ld\+json[\"']", html, re.I)), "No structured data declaration found."),
        (bool(re.search(r"href=[\"'](?:tel:|mailto:)|<form\b|(?:contact|book|quote|reserv)[^>]{0,80}</a>", html, re.I)), "No obvious contact or booking path detected in the returned HTML."),
    ]
    passed = sum(bool(value) for value, _ in checks)
    return {"score": round(passed / len(checks) * 100), "passed": passed, "total": len(checks), "url": url, "note": "Observed in the public page HTML. This is a foundations check, not a speed, accessibility or search ranking audit.", "findings": [finding for value, finding in checks if not value]}


def submit_teardown(data: dict):
    limits = {"name": 100, "business": 100, "email": 254, "website": 200}
    for field, maximum in limits.items():
        value = data.get(field)
        if not isinstance(value, str) or not value.strip() or len(value) > maximum or re.search(r"[\x00-\x1f\x7f]", value):
            raise ValueError(f"Please check your {field}.")
    if not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", data["email"]):
        raise ValueError("Enter a valid email address.")
    if data.get("consent") is not True:
        raise ValueError("Contact permission is required.")
    payload = {"nonce": data.get("nonce") or str(uuid.uuid4()), "business": data["business"].strip(), "email": data["email"].strip(), "contactName": data["name"].strip(), "website": data["website"].strip(), "interest": "Website and digital experience", "goal": "Free 60-second website video teardown requested through the new Palace Studio concept.", "consent": True, "website2": "", "preferredContact": "Email"}
    request = urllib.request.Request(PUBLIC_ORIGIN + "/api/public/inquiry", data=json.dumps(payload).encode(), headers={"Content-Type": "application/json", "Origin": PUBLIC_ORIGIN}, method="POST")
    try:
        with urllib.request.urlopen(request, timeout=12) as response:
            receipt = json.load(response)
    except urllib.error.HTTPError as error:
        if error.code == 429:
            raise ValueError("The request limit has been reached. Please try again later.") from error
        raise ValueError("The inquiry service could not accept the request. Please try the project inquiry link.") from error
    if not receipt.get("received"):
        raise ValueError("Your request could not be confirmed. Please use the project inquiry link.")
    return {"received": True, "receipt": receipt["receipt"], "message": "Request received in Palace Command. We will review your website and follow up by email."}


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def log_message(self, *_):
        pass  # No contact information or pasted website URLs in logs.

    def end_headers(self):
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def list_directory(self, _):
        self.send_error(404)

    def do_GET(self):
        path = urllib.parse.unquote(urllib.parse.urlsplit(self.path).path)
        if path.endswith((".py", ".md", ".json", ".mjs")) or any(part.startswith(".") for part in pathlib.PurePosixPath(path).parts if part not in ("/", ".")):
            self.send_error(404)
            return
        super().do_GET()

    def respond(self, status, data):
        body = json.dumps(data).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):
        if self.path not in ("/api/audit-url", "/api/teardown"):
            return self.respond(404, {"error": "Not found."})
        if self.headers.get("Origin") not in (None, "http://127.0.0.1:8475", "http://localhost:8475"):
            return self.respond(403, {"error": "Use the form on the concept site."})
        if not self.headers.get("Content-Type", "").startswith("application/json"):
            return self.respond(415, {"error": "JSON request required."})
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if not 0 < length <= 5000:
                return self.respond(413, {"error": "Request too large."})
            data = json.loads(self.rfile.read(length))
            if not isinstance(data, dict):
                raise ValueError("Invalid request.")
            with RATE_LOCK:
                bucket = RATES[self.client_address[0]]
                now = time.monotonic()
                while bucket and now - bucket[0] > 60:
                    bucket.popleft()
                if len(bucket) >= 15:
                    return self.respond(429, {"error": "Please wait a moment before checking again."})
                bucket.append(now)
            if self.path == "/api/teardown":
                return self.respond(201, submit_teardown(data))
            if not PROBES.acquire(blocking=False):
                return self.respond(429, {"error": "Checks are busy. Please try again shortly."})
            try:
                html, url, status = fetch_page(data.get("url", ""))
                return self.respond(200, analyze_page(html, url, status))
            finally:
                PROBES.release()
        except (ValueError, UnicodeError) as error:
            return self.respond(400, {"error": str(error)})
        except (OSError, http.client.HTTPException, TimeoutError):
            if self.path == "/api/teardown":
                return self.respond(502, {"error": "The inquiry service could not be reached. Your request has not been confirmed."})
            return self.respond(200, {"score": None, "passed": 0, "total": 8, "note": "The website could not be checked automatically. Request a personal teardown for a real assessment.", "findings": []})


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", type=int, default=8475)
    args = parser.parse_args()
    print(f"Palace Studio concept: http://127.0.0.1:{args.port}/", flush=True)
    ThreadingHTTPServer(("127.0.0.1", args.port), Handler).serve_forever()
