/* Trueform booking and navigation. Preserve the existing photo picker, preview and photoCount behavior. */
(() => {
  const API = "https://pxelq44rtqm4yadq5cw2ydxmha0kmneg.lambda-url.us-east-2.on.aws/";
  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll(".chev").forEach(btn => {
    btn.addEventListener("click", () => {
      const el = document.getElementById(btn.dataset.shift);
      if (el) el.scrollBy({left: Number(btn.dataset.dir) * el.clientWidth * .92, behavior: reduced() ? "instant" : "smooth"});
    });
  });
  document.querySelectorAll(".menu a").forEach(a => a.addEventListener("click", () => {
    const menu = a.closest("details");
    if (menu) menu.open = false;
  }));
  document.querySelectorAll("a[data-service]").forEach(a => a.addEventListener("click", () => {
    const form = document.getElementById("form");
    if (!form) return;
    const choice = Array.from(form.querySelectorAll('input[name="service"]')).find(el => el.value === a.dataset.service);
    if (choice) {choice.checked = true; choice.dispatchEvent(new Event("input", {bubbles:true}));}
  }));
  const overlay = document.getElementById("overlay");
  const fab = document.getElementById("fab");
  const close = document.getElementById("close");
  if (overlay && fab && close) {
    let prior = null, previousOverflow = "";
    const background = Array.from(document.body.children).filter(el => el !== overlay && !["SCRIPT","NOSCRIPT"].includes(el.tagName));
    function open() {
      prior = document.activeElement;
      previousOverflow = document.body.style.overflow;
      background.forEach(el => el.inert = true);
      document.body.style.overflow = "hidden";
      overlay.hidden = false;
      overlay.classList.add("open");
      fab.setAttribute("aria-expanded","true");
      close.focus();
    }
    function hide() {
      overlay.classList.remove("open");
      overlay.hidden = true;
      fab.setAttribute("aria-expanded","false");
      background.forEach(el => el.inert = false);
      document.body.style.overflow = previousOverflow;
      prior?.focus();
    }
    fab.addEventListener("click",open);
    close.addEventListener("click",hide);
    overlay.addEventListener("click", e => {if(e.target === overlay) hide();});
    overlay.addEventListener("keydown", e => {
      if (e.key === "Escape") {e.preventDefault();hide();return;}
      if (e.key !== "Tab") return;
      const candidates = Array.from(overlay.querySelectorAll('a[href],button:not(:disabled),input:not(:disabled),textarea:not(:disabled),[tabindex="0"]'))
        .filter(el => el.getClientRects().length && (el.type !== "radio" || el.checked));
      if(!candidates.length) return;
      const first=candidates[0], last=candidates[candidates.length-1];
      if (e.shiftKey && document.activeElement === first) {e.preventDefault();last.focus();}
      else if (!e.shiftKey && document.activeElement === last) {e.preventDefault();first.focus();}
    });
  }
  // The approved scope does not change the existing attachment feature.
  const drop = document.getElementById("drop");
  const input = document.getElementById("photos");
  const thumbs = document.getElementById("thumbs");
  if (drop && input && thumbs) {
    drop.onclick = () => input.click();
    const add = (files) => {
      [...files].forEach((f) => {
        if (!f.type.startsWith("image/")) return;
        const img = document.createElement("img");
        img.alt = f.name;
        img.src = URL.createObjectURL(f);
        thumbs.appendChild(img);
      });
    };
    drop.addEventListener("dragover", (e) => e.preventDefault());
    drop.addEventListener("drop", (e) => { e.preventDefault(); add(e.dataTransfer.files); });
    input.addEventListener("change", () => add(input.files));
  }
  for (const id of ["form","mini"]) {
    const form = document.getElementById(id);
    if(!form) continue;
    const submit = form.querySelector('button[type="submit"]');
    const status = form.querySelector('[role="status"]');
    const label = submit.textContent;
    let pending = false, received = false;
    const report = (text, state) => { status.hidden=false;status.dataset.state=state;status.textContent=text; };
    const reset = () => {
      if(pending)return;
      if(received){received=false;submit.disabled=false;submit.textContent=label;}
      status.hidden=true;
    };
    form.addEventListener("input", reset);
    form.addEventListener("submit", async event => {
      event.preventDefault();
      if(pending || received || !form.reportValidity()) return;
      pending = true; submit.disabled = true; submit.textContent = "Submitting…";
      form.setAttribute("aria-busy","true");
      report("Sending your request…","pending");
      const fd=new FormData(form);
      const controller=new AbortController();
      const timeout=setTimeout(()=>controller.abort(),15000);
      try {
        const res=await fetch(API,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({
          service:fd.get("service"),addr:String(fd.get("addr")).trim(),name:String(fd.get("name")).trim(),
          phone:String(fd.get("phone")).trim(),notes:String(fd.get("notes")||"").trim(),photoCount:id==="form"&&thumbs?thumbs.children.length:0
        }),signal:controller.signal});
        const data=await res.json();
        if(!res.ok || !data.ok) throw Error("Request not confirmed");
        received=true;
        report("Request received. We’ll call you to confirm the details and appointment.","success");
        submit.textContent="Request received";
      } catch(error) {
        report("We couldn’t confirm your request. Please call 770-555-0148 to check availability or confirm receipt.","error");
        submit.textContent=label;
      } finally {
        clearTimeout(timeout);
        pending=false; form.removeAttribute("aria-busy");
        submit.disabled=received;
      }
    });
    submit.disabled=false;
  }
})();
