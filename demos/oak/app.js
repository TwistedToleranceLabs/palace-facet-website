/* Intrinsic dimensions for dynamic team and case photography. */
window.OH_RESPONSIVE_IMAGES = {"media/about-office-v3-1024.webp":{"src":"media/about-office-v3-1024.webp","width":1024,"height":563},"media/case1-after-v3-1600.webp":{"src":"media/case1-after-v3-1600.webp","width":1600,"height":647},"media/case1-before-v3-1600.webp":{"src":"media/case1-before-v3-1600.webp","width":1600,"height":763},"media/case2-after-v3-1600.webp":{"src":"media/case2-after-v3-1600.webp","width":1600,"height":881},"media/case2-before-v3-1600.webp":{"src":"media/case2-before-v3-1600.webp","width":1600,"height":734},"media/case2-bridge-v3-1400.webp":{"src":"media/case2-bridge-v3-1400.webp","width":1400,"height":1389},"media/demo-dentist-v3-1320.webp":{"src":"media/demo-dentist-v3-1320.webp","width":1320,"height":1802},"media/monument-sign-v3-669.webp":{"src":"media/monument-sign-v3-669.webp","width":669,"height":672},"media/office-3d-scan-v3-900.webp":{"src":"media/office-3d-scan-v3-900.webp","width":900,"height":600},"media/office-exterior-v3-669.webp":{"src":"media/office-exterior-v3-669.webp","width":669,"height":672},"media/office-interior-v3-669.webp":{"src":"media/office-interior-v3-669.webp","width":669,"height":672},"media/office-puppy-v3-669.webp":{"src":"media/office-puppy-v3-669.webp","width":669,"height":672},"media/office-suite-warm-v3-1200.webp":{"src":"media/office-suite-warm-v3-1200.webp","width":1200,"height":802},"media/office-suite-v3-900.webp":{"src":"media/office-suite-v3-900.webp","width":900,"height":600},"media/team-concierge-v3-900.webp":{"src":"media/team-concierge-v3-900.webp","width":900,"height":1348},"media/team-hygienist-v3-900.webp":{"src":"media/team-hygienist-v3-900.webp","width":900,"height":601},"media/team-implant-coord-v3-900.webp":{"src":"media/team-implant-coord-v3-900.webp","width":900,"height":592},"media/team-pediatric-v3-900.webp":{"src":"media/team-pediatric-v3-900.webp","width":900,"height":600}};
/* ==========================================================================
   Cedar Grove Family Dentistry — Concept v3 Interactive Runtime (Zero WebGL)
   Hero Carousel · Ages & Stages Accordions · Storybook Smile Studio (Kids
   Station Explorer + Brave PNG Certificate + Before/After + Clear Aligner SVG)
   Team 01/05 Slider · Membership Calc · Insurance Search · Local Booking Preview
   ========================================================================== */

(() => {

  const CARRIERS = [
    "Aetna",
    "Ameritas",
    "Anthem (BCBS)",
    "Cigna",
    "GEHA",
    "Guardian",
    "Humana",
    "MetLife",
    "Principal",
    "United Concordia",
    "United HealthCare (UHC)",
    "Many Medicare Advantage plans",
    "Veteran Affairs Community Care Network (VACCN)",
    "Always Care (Unum/Starmount)",
    "Connection Dental",
    "DNOA (BCBS / Dearborn National)",
    "GeoBlue",
    "Lincoln Financial",
    "Altus Dental, Inc.",
    "Best Life and Health Insurance Co.",
    "Careington International Corporation",
    "Capital BlueCross",
    "Community Care of Oklahoma Medicare Advantage",
    "DenteMax & Associated Brands",
    "Dominion National & Sub-networks",
    "FCE Benefit Administrators",
    "Foundation for Medical Care",
    "Kaiser Permanente",
    "Luminare Health (Coresource/Trustmark)",
    "Med-Pay Inc.",
    "Merchants Benefit Administration",
    "National Rural Electric Cooperative Assoc (NRECA)",
    "NovaNet Inc. & associated carriers",
    "Pequot Plus Health Benefit Services",
    "Personify Health",
    "Point C (Mid America Benefits)",
    "Preferred Health Professionals",
    "Solstice Benefits, Inc.",
    "Starmount",
    "Sun Life Financial Inc.",
    "TransWestern Insurance Administrators",
    "TriStar Benefit Administrators",
    "United Medical Resources (UMR)"
  ];

  const TEAM_ROSTER = [
    {
      "index": "01",
      "tag": "Lead Dentist & Owner",
      "role": "General, Family & Implant Dentistry",
      "name": "Dr. Adrian Park, DMD",
      "bio": "Dr. Adrian Park is a fictional clinician for this design demonstration. The profile illustrates clear, approachable communication and family-focused care.",
      "photo": "media/demo-dentist-v3-1320.webp",
      "alt": "Dr. Adrian Park, DMD smiling in clinical scrubs",
      "facts": [
        [
          "Education",
          "Fictional clinician created for this design demo"
        ],
        [
          "Prior studies",
          "Illustrative practice and care team"
        ],
        [
          "Languages",
          "English & Korean (한국어)"
        ]
      ]
    },
    {
      "index": "02",
      "tag": "Illustrative Care Role",
      "role": "Preventive Care",
      "name": "Hygiene Care",
      "bio": "An illustration of the preventive-care experience: thoughtful cleanings, gum-health discussions and practical guidance for maintaining healthy teeth.",
      "photo": "media/team-hygienist-v3-900.webp",
      "alt": "Illustrative portrait representing dental hygiene care",
      "facts": [
        [
          "Prevention",
          "Routine cleanings & oral health education"
        ],
        [
          "Gum health",
          "Care based on your individual needs"
        ],
        [
          "Portrait",
          "Generated fictional colleague for this portfolio demo"
        ]
      ]
    },
    {
      "index": "03",
      "tag": "Illustrative Care Role",
      "role": "Children’s Dental Care",
      "name": "Children’s Visit Support",
      "bio": "An illustration of age-appropriate visit support, helping young patients become familiar with the dental environment one step at a time.",
      "photo": "media/team-pediatric-v3-900.webp",
      "alt": "Illustrative portrait representing children's dental care",
      "facts": [
        [
          "Visit support",
          "Explanations at a child's pace"
        ],
        [
          "Comfort",
          "Discuss suitable options with Dr. Park"
        ],
        [
          "Portrait",
          "Generated fictional colleague for this portfolio demo"
        ]
      ]
    },
    {
      "index": "04",
      "tag": "Illustrative Care Role",
      "role": "Digital Dentistry",
      "name": "Scan & Treatment Support",
      "bio": "An illustration of how digital imaging can help patients understand their teeth and the options available for implants and clear aligners.",
      "photo": "media/team-implant-coord-v3-900.webp",
      "alt": "Illustrative portrait representing digital dentistry support",
      "facts": [
        [
          "Implants",
          "$49 exam and initial imaging offer; ask about details"
        ],
        [
          "Aligners",
          "OrthoFX clear aligners"
        ],
        [
          "Portrait",
          "Generated fictional colleague for this portfolio demo"
        ]
      ]
    },
    {
      "index": "05",
      "tag": "Illustrative Care Role",
      "role": "Patient Services",
      "name": "Patient Access Support",
      "bio": "An illustration of the front-office experience: help with appointments, practice-listed insurance plans and options for patients without dental insurance.",
      "photo": "media/team-concierge-v3-900.webp",
      "alt": "Illustrative portrait representing patient access support",
      "facts": [
        [
          "Insurance",
          "Ask the office to confirm your individual plan"
        ],
        [
          "Language",
          "Korean appointments with Dr. Park by arrangement"
        ],
        [
          "Portrait",
          "Generated fictional colleague for this portfolio demo"
        ]
      ]
    }
  ];

  const STATION_NOTES = {
    "nook": {
      "title": "1 · Sunny Living-Room Nook",
      "kid": "Take a seat, get comfortable and look around. You've made it to the first stop!",
      "parent": "Our welcoming waiting area helps families settle in at their own pace."
    },
    "camera": {
      "title": "2 · Magic Tooth Camera",
      "kid": "A little camera can take pictures of your teeth. See how a dentist gets to know your smile!",
      "parent": "Digital scans can reduce the need for traditional impressions when appropriate."
    },
    "tickler": {
      "title": "3 · Meet the Tooth Tickler",
      "kid": "Your dental team can explain the tools and show you how they work. It's okay to ask questions!",
      "parent": "Age-appropriate explanations help children prepare. Comfort options, including nitrous oxide when appropriate, can be discussed with Dr. Park."
    },
    "chest": {
      "title": "4 · Brave Smile Explorer",
      "kid": "You've explored the dental visit! Celebrate your curiosity with a certificate to keep.",
      "parent": "This downloadable activity is an educational keepsake, not a promise of treatment or a reward for staying quiet."
    }
  };

  const CLINICAL_CASES = {
    "case1": {
      "before": "media/case1-before-v3-1600.webp",
      "after": "media/case1-after-v3-1600.webp",
      "title": "Front-Tooth Restoration",
      "caption": "Dr. Park replaced an older projecting crown and improved the appearance of four upper front teeth using crowns on the central incisors and ceramic veneers on the neighboring teeth.",
      "hasBridgeToggle": false
    },
    "case2": {
      "before": "media/case2-before-v3-1600.webp",
      "after": "media/case2-after-v3-1600.webp",
      "title": "Conservative Front-Tooth Replacement",
      "caption": "After a skateboarding injury, Dr. Park used a custom 3D-printed Maryland bridge to replace a missing upper front tooth, conserving the neighboring teeth and preserving space for a possible future implant.",
      "hasBridgeToggle": true
    }
  };

  const SVG_TEETH = [
    { x: 74, y: 198, r0: -24, dx: -8, dy: 8, r1: -14, h: 25, w: 15 },
    { x: 108, y: 164, r0: -18, dx: -5, dy: -6, r1: -10, h: 27, w: 16 },
    { x: 144, y: 136, r0: 14, dx: 4, dy: 6, r1: -6, h: 29, w: 18 },
    { x: 182, y: 114, r0: -14, dx: -4, dy: -7, r1: -3, h: 31, w: 19 },
    { x: 222, y: 100, r0: 16, dx: 4, dy: 5, r1: -1, h: 33, w: 20 },
    { x: 266, y: 94, r0: -10, dx: -4, dy: -4, r1: 0, h: 35, w: 22 },
    { x: 318, y: 94, r0: 12, dx: 4, dy: 5, r1: 0, h: 35, w: 22 },
    { x: 362, y: 100, r0: -16, dx: -4, dy: -4, r1: 1, h: 33, w: 20 },
    { x: 402, y: 114, r0: 14, dx: 4, dy: 7, r1: 3, h: 31, w: 19 },
    { x: 440, y: 136, r0: -14, dx: -4, dy: -6, r1: 6, h: 29, w: 18 },
    { x: 476, y: 164, r0: 16, dx: 5, dy: 6, r1: 10, h: 27, w: 16 },
    { x: 510, y: 198, r0: 24, dx: 8, dy: -7, r1: 14, h: 25, w: 15 }
  ];

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function initDrawer() {
    const drawer = document.getElementById("mobile-drawer");
    const openBtn = document.querySelector("[data-mobile-open]");
    const closeBtn = drawer?.querySelector("[data-mobile-close]");
    if (!drawer || !openBtn) return;
    let opened = false;
    let previousOverflow = "";
    let siblings = new Map();
    const focusable = () => [...drawer.querySelectorAll("a[href], button:not(:disabled), [tabindex]:not([tabindex='-1'])")].filter((el) => !el.closest("[hidden], [inert]") && el.getClientRects().length);
    const canFocus = (el) => el && el.getClientRects().length && !el.closest("[hidden], [inert]");
    const setOpen = (state, restoreFocus = true) => {
      if (state === opened) return;
      opened = state;
      if (state) {
        previousOverflow = document.body.style.overflow;
        siblings = new Map([...document.body.children].filter((el) => el !== drawer && !el.matches("script, style")).map((el) => [el, el.inert]));
        drawer.hidden = false;
        drawer.inert = false;
        drawer.removeAttribute("aria-hidden");
        drawer.classList.add("is-open");
        if (closeBtn) closeBtn.focus({ preventScroll: true });
        else drawer.focus({ preventScroll: true });
        siblings.forEach((_, el) => { el.inert = true; });
        document.body.style.overflow = "hidden";
      } else {
        siblings.forEach((wasInert, el) => { el.inert = wasInert; });
        siblings.clear();
        document.body.style.overflow = previousOverflow;
        if (restoreFocus) {
          (canFocus(openBtn) ? openBtn : document.querySelector(".crest-brand"))?.focus({ preventScroll: true });
        } else if (drawer.contains(document.activeElement)) {
          document.activeElement.blur();
        }
        drawer.classList.remove("is-open");
        drawer.hidden = true;
        drawer.inert = true;
        drawer.setAttribute("aria-hidden", "true");
      }
      openBtn.setAttribute("aria-expanded", String(state));
    };
    openBtn.addEventListener("click", () => setOpen(true));
    closeBtn?.addEventListener("click", () => setOpen(false));
    // Capture ensures the drawer restores underlying content before a second
    // dialog's own booking/concierge trigger runs.
    drawer.addEventListener("click", (event) => {
      const trigger = event.target.closest("a, [data-open-booking], [data-open-concierge]");
      if (!trigger) return;
      if (trigger.matches("a[href]") && trigger.hash && trigger.pathname === location.pathname && trigger.origin === location.origin) {
        const target = document.getElementById(decodeURIComponent(trigger.hash.slice(1)));
        setOpen(false);
        if (target) {
          if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
          target.focus({ preventScroll: true });
        }
      } else setOpen(false);
    }, true);
    drawer.addEventListener("keydown", (event) => {
      if (!opened) return;
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        setOpen(false);
      } else if (event.key === "Tab") {
        const items = focusable();
        const first = items[0], last = items[items.length - 1];
        if (!first) { event.preventDefault(); drawer.focus(); return; }
        if (event.shiftKey && (document.activeElement === first || !drawer.contains(document.activeElement))) {
          event.preventDefault(); last.focus();
        } else if (!event.shiftKey && (document.activeElement === last || !drawer.contains(document.activeElement))) {
          event.preventDefault(); first.focus();
        }
      }
    });
    document.addEventListener("focusin", (event) => {
      if (opened && !drawer.contains(event.target)) (focusable()[0] || drawer).focus();
    });
    const wide = window.matchMedia("(min-width: 1081px)");
    wide.addEventListener?.("change", (event) => { if (event.matches) setOpen(false); });
  }


  function setImageSource(img, src, alt) {
    if (!img || !src) return;
    const media = window.OH_RESPONSIVE_IMAGES?.[src];
    const url = media?.src || src;
    if (img.getAttribute("src") !== url) {
      if (media?.srcset) {
        img.sizes = media.sizes || img.sizes || "(max-width: 680px) 100vw, 50vw";
        img.srcset = media.srcset;
      } else {
        img.removeAttribute("srcset");
        img.removeAttribute("sizes");
      }
      img.src = url;
    }
    if (media?.width && media?.height) { img.width = media.width; img.height = media.height; }
    if (alt) img.alt = alt;
  }

  function revealImage(img) {
    if (!img?.dataset.src) return;
    const media = window.OH_RESPONSIVE_IMAGES?.[img.dataset.src];
    if (img.dataset.srcset || media?.srcset) {
      img.sizes = img.dataset.sizes || media?.sizes || img.sizes || "100vw";
      img.srcset = img.dataset.srcset || media.srcset;
    }
    img.src = media?.src || img.dataset.src;
    delete img.dataset.src;
    delete img.dataset.srcset;
    delete img.dataset.sizes;
  }

  function initHeroCarousel() {
    const wrap = document.querySelector("[data-hero-carousel]");
    if (!wrap) return;
    const slides = [...wrap.querySelectorAll(".hero-slide")];
    const dots = [...document.querySelectorAll("[data-hero-dot]")];
    const status = document.getElementById("hero-carousel-status");
    if (!slides.length) return;
    let idx = 0;
    const show = (nextIdx) => {
      idx = (nextIdx + slides.length) % slides.length;
      slides.forEach((slide, i) => {
        const active = i === idx;
        if (active) revealImage(slide.querySelector("img"));
        slide.classList.toggle("is-active", active);
        slide.setAttribute("aria-hidden", String(!active));
        slide.inert = !active;
      });
      dots.forEach((dot, i) => {
        dot.classList.toggle("is-active", i === idx);
        dot.setAttribute("aria-pressed", String(i === idx));
      });
      if (status) status.textContent = `Photo ${idx + 1} of ${slides.length}: ${slides[idx].querySelector("img")?.alt || ""}`;
    };
    wrap.querySelector("[data-hero-prev]")?.addEventListener("click", () => show(idx - 1));
    wrap.querySelector("[data-hero-next]")?.addEventListener("click", () => show(idx + 1));
    dots.forEach((dot, i) => dot.addEventListener("click", () => show(i)));
    const onKey = (event) => {
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        show(idx + (event.key === "ArrowRight" ? 1 : -1));
      }
    };
    wrap.addEventListener("keydown", onKey);
    dots[0]?.parentElement?.addEventListener("keydown", onKey);
    show(0);
  }

  function initAccordions() {
    const cards = [...document.querySelectorAll("[data-stage-card]")];
    const setState = (card, state) => {
      card.classList.toggle("is-open", state);
      card.querySelector("[data-stage-toggle]")?.setAttribute("aria-expanded", String(state));
      const panel = card.querySelector(".stage-panel");
      if (panel) panel.hidden = !state;
    };
    cards.forEach((card) => {
      const btn = card.querySelector("[data-stage-toggle]");
      if (!btn) return;
      setState(card, card.classList.contains("is-open"));
      btn.addEventListener("click", () => {
        const willOpen = !card.classList.contains("is-open");
        cards.forEach((c) => setState(c, willOpen && card === c));
      });
    });
  }

  function initSmileStudio() {
    const tabBtns = [...document.querySelectorAll("[data-studio-tab]")];
    const panes = [...document.querySelectorAll("[data-studio-pane]")];
    const chooseTab = (btn, focus = false) => {
      const target = btn.dataset.studioTab;
      tabBtns.forEach((b) => {
        const selected = b === btn;
        b.classList.toggle("is-active", selected);
        b.setAttribute("aria-selected", String(selected));
        b.tabIndex = selected ? 0 : -1;
      });
      panes.forEach((pane) => {
        const active = pane.dataset.studioPane === target;
        pane.classList.toggle("is-active", active);
        pane.hidden = !active;
      });
      if (focus) btn.focus();
    };
    tabBtns.forEach((btn, idx) => {
      btn.addEventListener("click", () => chooseTab(btn));
      btn.addEventListener("keydown", (event) => {
        let next;
        if (event.key === "ArrowLeft") next = (idx - 1 + tabBtns.length) % tabBtns.length;
        else if (event.key === "ArrowRight") next = (idx + 1) % tabBtns.length;
        else if (event.key === "Home") next = 0;
        else if (event.key === "End") next = tabBtns.length - 1;
        else return;
        event.preventDefault();
        chooseTab(tabBtns[next], true);
      });
    });
    if (tabBtns.length) chooseTab(tabBtns.find((b) => b.classList.contains("is-active")) || tabBtns[0]);

    // Storybook explorer: local state only, fixed demo name, four earned stars.
    const stationBtns = [...document.querySelectorAll("[data-station]")];
    const stars = [...document.querySelectorAll("[data-kid-star]")];
    const noteTitle = document.getElementById("station-note-title");
    const noteBody = document.getElementById("station-note-body");
    const statusText = document.getElementById("kids-stars-status");
    const downloadStatus = document.getElementById("kids-download-status");
    const certBtn = document.getElementById("download-kid-cert");
    const previewWrap = document.getElementById("kid-cert-preview-wrap");
    const previewImg = document.getElementById("kid-cert-preview");
    const visited = new Set(stationBtns.filter((btn) => btn.classList.contains("is-visited")).map((btn) => btn.dataset.station));
    let downloading = false;
    let certPreviewReady = false;

    const renderCertificateCanvas = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 1200;
      canvas.height = 800;
      const ctx = canvas.getContext("2d");
      if (!ctx) return null;
      ctx.fillStyle = "#FFFDF7";
      ctx.fillRect(0, 0, 1200, 800);
      ctx.strokeStyle = "#004A59";
      ctx.lineWidth = 18;
      ctx.strokeRect(36, 36, 1128, 728);
      ctx.strokeStyle = "#E0C86B";
      ctx.lineWidth = 4;
      ctx.strokeRect(58, 58, 1084, 684);
      ctx.fillStyle = "#004A59";
      ctx.textAlign = "center";
      ctx.font = "600 26px Georgia, serif";
      ctx.fillText("CEDAR GROVE FAMILY DENTISTRY · NEWNAN, GEORGIA", 600, 148);
      ctx.font = "500 62px Georgia, serif";
      ctx.fillText("Brave Smile Explorer Certificate", 600, 240, 1020);
      ctx.fillStyle = "#7E7429";
      ctx.font = "500 28px Georgia, serif";
      ctx.fillText("Proudly presented to", 600, 326);
      ctx.fillStyle = "#172B2E";
      ctx.font = "600 64px Georgia, serif";
      ctx.fillText("Brave Explorer", 600, 424);
      ctx.fillStyle = "#004A59";
      ctx.font = "600 34px Georgia, serif";
      ctx.fillText("★   ★   ★   ★", 600, 510);
      ctx.fillStyle = "#526163";
      ctx.font = "500 26px Georgia, serif";
      ctx.fillText("For curiosity and courage while exploring all four dental-visit stations.", 600, 586, 1020);
      ctx.font = "600 22px Georgia, serif";
      ctx.fillText("Website design preview · Sample keepsake", 600, 668);
      return canvas;
    };

    const syncStars = () => {
      stars.forEach((star, i) => star.classList.toggle("is-lit", i < visited.size));
      if (visited.size >= 4 && previewWrap && previewImg) {
        if (!certPreviewReady) {
          const canvas = renderCertificateCanvas();
          if (canvas) {
            previewImg.src = canvas.toDataURL("image/png");
            certPreviewReady = true;
            previewWrap.hidden = false;
          }
        } else {
          previewWrap.hidden = false;
        }
      }
      if (statusText) {
        statusText.textContent = visited.size >= 4
          ? "You earned all four stars! Preview and download your sample certificate below."
          : `${visited.size} of 4 friendly stations explored. Explore all four to earn a sample certificate.`;
      }
      if (certBtn) certBtn.disabled = visited.size < 4 || downloading;
    };
    stationBtns.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.classList.contains("is-current")));
      btn.addEventListener("click", () => {
        const key = btn.dataset.station;
        visited.add(key);
        stationBtns.forEach((b) => {
          b.classList.toggle("is-current", b === btn);
          b.setAttribute("aria-pressed", String(b === btn));
        });
        btn.classList.add("is-visited");
        const info = STATION_NOTES[key];
        if (info && noteTitle && noteBody) {
          noteTitle.textContent = info.title;
          noteBody.textContent = `${info.kid} ${info.parent}`;
        }
        syncStars();
      });
    });
    syncStars();

    certBtn?.addEventListener("click", async () => {
      if (downloading || visited.size < 4) return;
      downloading = true;
      syncStars();
      if (downloadStatus) downloadStatus.textContent = "Preparing your sample certificate…";
      try {
        const canvas = renderCertificateCanvas();
        if (!canvas) throw new Error("Canvas unavailable");

        const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
        if (!blob) throw new Error("PNG unavailable");
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "Oak-Hill-Brave-Smile-Certificate-Sample.png";
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 30000);
        if (downloadStatus) downloadStatus.textContent = "Your browser has been asked to save the sample PNG.";
      } catch {
        if (downloadStatus) downloadStatus.textContent = "The certificate could not be prepared. Please try again.";
      } finally {
        downloading = false;
        syncStars();
      }
    });

    // Comparison gallery; the native range supports full before/after endpoints.
    document.querySelectorAll("[data-ba-gallery]").forEach((gallery) => {
      const stage = gallery.querySelector("[data-ba-stage]");
      const range = gallery.querySelector("[data-ba-range]");
      const beforeImg = gallery.querySelector("[data-ba-before-img]");
      const afterImg = gallery.querySelector("[data-ba-after-img]");
      const titleEl = gallery.querySelector("[data-ba-title]");
      const capEl = gallery.querySelector("[data-ba-caption]");
      const caseStatus = gallery.querySelector("[data-ba-status]");
      const caseBtns = [...gallery.querySelectorAll("[data-ba-case]")];
      const bridgeToggle = gallery.querySelector("[data-ba-bridge-toggle]");
      const bridgeBox = gallery.querySelector("[data-ba-bridge-box]");
      let currentCase = "case1";
      const setPos = (val) => {
        const number = Number(val);
        const clamped = Math.max(0, Math.min(100, Number.isFinite(number) ? number : 50));
        stage?.style.setProperty("--pos", `${clamped}%`);
        if (range) {
          range.value = String(clamped);
          range.setAttribute("aria-valuetext", `${clamped}% before, ${100 - clamped}% after`);
        }
      };
      const loadCase = (key) => {
        const c = CLINICAL_CASES[key];
        if (!c) return;
        currentCase = key;
        const caseName = key === "case2" ? "front-tooth replacement" : "front-tooth restoration";
        setImageSource(beforeImg, c.before, `Before: ${caseName} case photograph`);
        setImageSource(afterImg, c.after, `After: ${caseName} case photograph`);
        if (titleEl) titleEl.textContent = c.title;
        if (capEl) capEl.textContent = c.caption;
        caseBtns.forEach((btn) => {
          const active = btn.dataset.baCase === key;
          btn.classList.toggle("is-active", active);
          btn.setAttribute("aria-pressed", String(active));
        });
        if (bridgeToggle) {
          bridgeToggle.hidden = !c.hasBridgeToggle;
          bridgeToggle.setAttribute("aria-expanded", "false");
        }
        if (bridgeBox) bridgeBox.hidden = true;
        setPos(50);
        if (caseStatus) caseStatus.textContent = `Selected case: ${c.title}`;
      };
      range?.addEventListener("input", () => setPos(range.value));
      caseBtns.forEach((btn) => btn.addEventListener("click", () => {
        if (btn.dataset.baCase !== currentCase) loadCase(btn.dataset.baCase);
      }));
      if (bridgeToggle && bridgeBox) {
        bridgeToggle.addEventListener("click", () => {
          bridgeBox.hidden = !bridgeBox.hidden;
          bridgeToggle.setAttribute("aria-expanded", String(!bridgeBox.hidden));
          if (!bridgeBox.hidden) revealImage(bridgeBox.querySelector("img"));
        });
      }
      // Preserve static first-case image responsive attributes until a real switch.
      setPos(range?.value ?? 50);
    });

    // Lightweight educational SVG arch: no clinical timeline or predicted outcome.
    const archSvg = document.getElementById("v3-arch-svg");
    const archRange = document.getElementById("v3-aligner-range");
    const archLabel = document.getElementById("v3-aligner-label");
    const group = archSvg?.querySelector("[data-v3-arch-teeth]");
    if (group && archRange) {
      const nodes = SVG_TEETH.map((spec) => {
        const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
        const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
        rect.setAttribute("x", String(-spec.w / 2));
        rect.setAttribute("y", String(-spec.h / 2));
        rect.setAttribute("width", String(spec.w));
        rect.setAttribute("height", String(spec.h));
        rect.setAttribute("rx", String(Math.round(spec.w * 0.35)));
        rect.setAttribute("class", "arch-tooth-rect");
        g.appendChild(rect);
        group.appendChild(g);
        return { g, spec };
      });
      const drawArch = (pct) => {
        const k = Math.max(0, Math.min(1, pct / 100));
        const inv = 1 - k;
        nodes.forEach(({ g, spec }) => {
          const x = spec.x + spec.dx * inv, y = spec.y + spec.dy * inv;
          const r = spec.r1 + (spec.r0 - spec.r1) * inv;
          g.setAttribute("transform", `translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${r.toFixed(1)})`);
        });
        const label = k < .25 ? "Early · Starting arrangement" : k < .75 ? "Middle · Illustrative movement" : "Later · Illustrative arrangement";
        if (archLabel) archLabel.textContent = label;
        archRange.setAttribute("aria-valuetext", label);
      };
      archRange.addEventListener("input", () => drawArch(Number(archRange.value)));
      drawArch(Number(archRange.value));
    }
  }

  function initTeamSlider() {
    const root = document.querySelector("[data-team-slider]");
    if (!root) return;

    const indexEl = root.querySelector("[data-team-index]");
    const status = root.querySelector("[data-team-status]");
    const tagEl = root.querySelector("[data-team-tag]");
    const roleEl = root.querySelector("[data-team-role]");
    const nameEl = root.querySelector("[data-team-name]");
    const bioEl = root.querySelector("[data-team-bio]");
    const imgEl = root.querySelector("[data-team-photo]");
    const specsEl = root.querySelector("[data-team-specs]");
    const prevBtn = root.querySelector("[data-team-prev]");
    const nextBtn = root.querySelector("[data-team-next]");

    let idx = 0;
    const render = (i) => {
      idx = (i + TEAM_ROSTER.length) % TEAM_ROSTER.length;
      const m = TEAM_ROSTER[idx];
      if (status) status.textContent = `Team profile ${idx + 1} of ${TEAM_ROSTER.length}: ${m.name}`;
      if (indexEl) indexEl.textContent = `${m.index} / 0${TEAM_ROSTER.length}`;
      if (tagEl) tagEl.textContent = m.tag;
      if (roleEl) roleEl.textContent = m.role;
      if (nameEl) nameEl.textContent = m.name;
      if (bioEl) bioEl.textContent = m.bio;
      if (imgEl) {
        if (i !== 0 || imgEl.dataset.teamInitialized) setImageSource(imgEl, m.photo, m.alt);
        else imgEl.alt = m.alt;
        imgEl.dataset.teamInitialized = "true";
      }
      if (specsEl) {
        specsEl.innerHTML = m.facts
          .map(
            ([lbl, val]) => `
            <div class="team-spec-item">
              <span class="team-spec-label">${escapeHtml(lbl)}</span>
              <span class="team-spec-val">${escapeHtml(val)}</span>
            </div>`
          )
          .join("");
      }
    };

    if (prevBtn) prevBtn.addEventListener("click", () => render(idx - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => render(idx + 1));
    render(0);
  }

  function initMembershipCalculator() {
    const root = document.querySelector("[data-membership-calc]");
    if (!root) return;
    const plans = {
      adult: {rate: 399, benefits: "Two routine cleanings per year, specified initial and follow-up exams, annual X-rays and fluoride, 15% off restorative treatment, and $500 off listed clear aligner or implant procedures."},
      child: {rate: 299, benefits: "Two routine cleanings per year, specified initial and follow-up exams, annual X-rays and fluoride, 15% off restorative treatment, and $500 off listed clear aligner or implant procedures."},
      perio: {rate: 299, benefits: "Specified initial and follow-up exams, annual X-rays and fluoride, 15% off restorative and periodontal treatment (including scaling and root planing or maintenance), and $500 off listed clear aligner or implant procedures. Routine cleanings are not listed as included in this tier; periodontal services are discounted rather than included."}
    };
    let plan = "adult";
    let members = 2;
    const tierBtns = [...root.querySelectorAll("[data-tier]")];
    const countEl = root.querySelector("[data-member-count]");
    const priceEl = root.querySelector("[data-annual-price]");
    const saveEl = root.querySelector("[data-annual-save]");
    const benefitsEl = root.querySelector("[data-plan-benefits]");
    const minus = root.querySelector("[data-member-minus]");
    const plus = root.querySelector("[data-member-plus]");
    const sync = () => {
      const selected = plans[plan];
      const total = selected.rate * members;
      if (countEl) countEl.textContent = `${members} ${members === 1 ? "Person" : "People"}`;
      if (priceEl) priceEl.textContent = `$${total.toLocaleString("en-US")}/yr`;
      if (saveEl) saveEl.textContent = `$${selected.rate}/person/year · selected plan`;
      if (benefitsEl) benefitsEl.textContent = selected.benefits;
      if (minus) minus.disabled = members === 1;
      if (plus) plus.disabled = members === 8;
      tierBtns.forEach((b) => {
        const active = b.dataset.tier === plan;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });
    };
    tierBtns.forEach((b) => b.addEventListener("click", () => {
      if (Object.prototype.hasOwnProperty.call(plans, b.dataset.tier)) plan = b.dataset.tier;
      sync();
    }));
    if (minus) minus.addEventListener("click", () => { members = Math.max(1, members - 1); sync(); });
    if (plus) plus.addEventListener("click", () => { members = Math.min(8, members + 1); sync(); });
    sync();
  }

  function initInsuranceFilter() {
    const input = document.querySelector("[data-ins-search]");
    const chips = document.querySelector("[data-ins-list]");
    const status = document.querySelector("[data-ins-status]");
    if (!chips) return;
    const normalize = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    const render = (q = "") => {
      const norm = normalize(q);
      const aliases = {va: "vaccn", "va community care": "vaccn", bcbs: "bcbs", uhc: "uhc", "united healthcare": "united healthcare"};
      const term = aliases[norm] || norm;
      const hits = term ? CARRIERS.filter((c) => normalize(c).includes(term)) : CARRIERS.slice(0, 13);
      chips.innerHTML = hits.map((c) => {
        const hi = /VACCN|Medicare Advantage/i.test(c) ? " carrier-chip--va" : "";
        return `<span class="carrier-chip${hi}">${escapeHtml(c)}</span>`;
      }).join("");
      if (status) {
        if (!norm) status.textContent = "Examples from the practice’s published directory. Search for more listed names or call 770-555-0136.";
        else status.textContent = hits.length
          ? `${hits.length} listed ${hits.length === 1 ? "match" : "matches"}. Call 770-555-0136 to confirm your specific plan and benefits.`
          : "No exact listed match. The office can help confirm whether your specific plan is accepted. Call 770-555-0136.";
      }
    };
    if (input) input.addEventListener("input", () => render(input.value));
    render();
  }

  function initBookingSystem() {
    // Design-only demonstration. No endpoint, network request, free-text
    // patient data, storage or simulated appointment confirmation.
    const OPTIONS = {"visitType":[["Family Cleaning & Exam","Cleaning & exam","정기 검진 및 스케일링"],["Children's Visit","Children’s visit","어린이 진료"],["Emergency / Tooth Pain","Urgent dental concern","응급 치과 진료·치통"],["$49 Implant Consult","$49 implant consultation","$49 임플란트 상담"],["$449 GLO Whitening","$449 GLO whitening","$449 GLO 치아 미백"],["Clear Aligners / Braces","Clear aligners / braces","투명 교정·치아 교정"],["Restorative / Crown / Filling","Restorative care","충전·크라운 등 수복 치료"],["Cosmetic / Veneers","Cosmetic / veneers","심미 치료·라미네이트"],["Sedation / Dental Anxiety","Comfort & sedation options","치과 진료 불안·진정 요법 상담"],["Cedar Grove Smiles Membership","Cedar Grove Smiles membership","Cedar Grove Smiles 멤버십"]],"preferredDay":[["Monday (9 AM – 6 PM)","Monday (9 AM – 6 PM)","월요일 (오전 9시–오후 6시)"],["Tuesday (8 AM – 5 PM)","Tuesday (8 AM – 5 PM)","화요일 (오전 8시–오후 5시)"],["Wednesday (8 AM – 5 PM)","Wednesday (8 AM – 5 PM)","수요일 (오전 8시–오후 5시)"],["Thursday (7 AM – 3 PM)","Thursday (7 AM – 3 PM)","목요일 (오전 7시–오후 3시)"]],"preferredTime":[["Any available time","Any available time","시간대 관계없음"],["Morning","Morning","오전"],["Afternoon","Afternoon","오후"]],"language":[["English","English","영어"],["Korean (한국어)","Korean (한국어)","한국어"],["Either","Either / both","영어·한국어 모두 가능"]]};
    const COPY = {"en":{"modalTitle":"Preview a visit request","previewEyebrow":"Design preview · 120 Demo Lane","step1":"Step 1 of 3 · Choose a sample visit","step2":"Step 2 of 3 · Preferred time and sample contact","visitLegend":"Sample visit type","visit":"Visit type","day":"Preferred day","time":"Preferred time","language":"Preferred language / 언어","name":"Sample name","phone":"Sample phone","email":"Sample email","sample":"This demonstration uses fixed sample contact details. Please do not enter personal information.","notice":"Website design preview — nothing is sent or scheduled.","official":"Portfolio booking demo","call":"Call Cedar Grove","urgentTitle":"Dental pain or an urgent concern?","urgentBody":"Call the practice to ask about availability during office hours instead of using this preview. For a life-threatening emergency, call 911.","next":"Next: sample details →","back":"← Back","preview":"Preview request","guardTitle":"Restore the sample contact details","guardBody":"This preview only accepts the fixed example contact details.","restore":"Restore sample details","receiptTitle":"Your request preview is ready.","receiptBody":"This is how an appointment request would look.","receiptTruth":"No appointment has been scheduled, and nothing has been sent.","contact":"Sample contact","reference":"Preview reference","edit":"Edit request","copy":"Copy example","copied":"Copied","copyFail":"Copy unavailable","receiptUrgent":"For urgent concerns or real scheduling, call","close":"Close booking preview","inlineTitle":"Preview an appointment request"},"ko":{"modalTitle":"예약 요청 미리보기","previewEyebrow":"디자인 미리보기 · 120 Demo Lane","step1":"1단계 (총 3단계) · 방문 목적 선택","step2":"2단계 (총 3단계) · 희망 시간 및 예시 연락처","visitLegend":"방문 목적 선택","visit":"방문 목적","day":"희망 요일","time":"희망 시간대","language":"희망 상담 언어","name":"예시 이름","phone":"예시 전화번호","email":"예시 이메일","sample":"이 미리보기에서는 고정된 예시 연락처만 사용합니다. 개인정보를 입력하지 마세요.","notice":"웹사이트 디자인 미리보기입니다. 어떤 요청도 전송되지 않으며, 실제 예약은 이루어지지 않습니다.","official":"공식 웹사이트에서 예약하기","call":"치과에 전화하기","urgentTitle":"치통이나 긴급한 치과 문제가 있으신가요?","urgentBody":"미리보기 대신 진료 시간 중 치과에 전화하여 진료 가능 여부를 확인해 주세요. 생명이 위급한 경우 911에 전화하세요.","next":"다음: 예시 정보 →","back":"← 이전","preview":"예약 요청 미리보기","guardTitle":"예시 연락처 복원","guardBody":"이 미리보기에서는 제공된 예시 연락처만 사용할 수 있습니다.","restore":"예시 정보 복원","receiptTitle":"예약 요청 미리보기가 준비되었습니다.","receiptBody":"예약 요청이 어떻게 표시되는지 보여 드리는 예시입니다.","receiptTruth":"실제 예약은 이루어지지 않았으며 어떤 정보도 전송되지 않았습니다.","contact":"예시 연락처","reference":"미리보기 참조 번호","edit":"요청 내용 수정","copy":"예시 복사","copied":"복사됨","copyFail":"복사할 수 없음","receiptUrgent":"긴급한 문제나 실제 예약은 다음 번호로 문의해 주세요:","close":"예약 미리보기 닫기","inlineTitle":"예약 요청 미리보기"}};
    const SAMPLE = Object.freeze({"fullName":"Sample Patient","phone":"770-555-0100","email":"patient@example.com"});
    const ALIASES = {"Children's Pediatric Visit":"Children's Visit","Children’s Visit":"Children's Visit","$49 3D Implant Consult":"$49 Implant Consult","Cosmetic / Veneers / Whitening":"Cosmetic / Veneers","Restorative / Crowns / Fillings":"Restorative / Crown / Filling","Dental Anxiety / Sedation":"Sedation / Dental Anxiety"};
    const DEFAULT_VISIT = "Family Cleaning & Exam";
    const URGENT = "Emergency / Tooth Pain";
    const modal = document.getElementById("booking-modal");
    const form = document.getElementById("v3-booking-form");
    const inlineForm = document.querySelector("[data-inline-booking]");
    const inlineOut = document.querySelector("[data-inline-confirm]");
    const confirmBox = document.getElementById("v3-booking-confirm");
    let step = 1;
    let overlay = null;
    let language = new URLSearchParams(location.search).get("lang") === "ko" ? "Korean (한국어)" : "English";

    const languageValue = value => /^(?:ko|ko-KR|Korean(?: \(한국어\))?|한국어)$/i.test(String(value || ""))
      ? "Korean (한국어)" : value === "Either" ? "Either" : "English";
    const serviceValue = value => {
      const v = ALIASES[value] || value;
      return OPTIONS.visitType.some(row => row[0] === v) ? v : DEFAULT_VISIT;
    };
    const langCode = value => languageValue(value) === "Korean (한국어)" ? "ko" : "en";
    const visible = el => el instanceof HTMLElement && !el.closest("[hidden], [inert]") &&
      el.getClientRects().length > 0 && getComputedStyle(el).visibility !== "hidden";
    function focus(el) { if (visible(el)) el.focus({ preventScroll: true }); }
    function focusables(container) {
      return [...container.querySelectorAll("a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),[tabindex]")]
        .filter(el => el.tabIndex >= 0 && visible(el));
    }

    function setField(f, name, value) {
      if (!f || !value) return;
      const fields = [...f.querySelectorAll(`[name="${name}"]`)];
      if (fields[0] instanceof HTMLSelectElement) {
        if ([...fields[0].options].some(option => option.value === value)) fields[0].value = value;
      } else {
        const radio = fields.find(el => el.value === value);
        if (radio) radio.checked = true;
      }
    }

    function selection(f) {
      const choice = name => {
        const value = f.elements.namedItem(name)?.value;
        return OPTIONS[name].some(item => item[0] === value) ? value : OPTIONS[name][0][0];
      };
      return { visitType: choice("visitType"), preferredDay: choice("preferredDay"),
        preferredTime: choice("preferredTime"), language: choice("language") };
    }

    function displayValue(name, value, code) {
      return OPTIONS[name].find(item => item[0] === value)?.[code === "ko" ? 2 : 1] || value;
    }

    function localize(root, code) {
      if (!root) return;
      const words = COPY[code];
      root.lang = code;
      root.querySelectorAll("[data-booking-text]").forEach(node => {
        const key = node.dataset.bookingText;
        if (words[key]) node.textContent = words[key];
      });
      root.querySelectorAll("[data-booking-visit-label]").forEach(node => {
        node.textContent = displayValue("visitType", node.dataset.bookingVisitLabel, code);
      });
      root.querySelectorAll("[data-booking-option]").forEach(node => {
        node.textContent = displayValue(node.dataset.bookingOption, node.value, code);
        if (node.dataset.bookingOption !== "language") node.removeAttribute("lang");
        else node.lang = node.value === "Korean (한국어)" ? "ko" : code;
      });
      root.querySelector("[data-booking-close]")?.setAttribute("aria-label",words.close);
    }

    function languageChanged(f) {
      language = selection(f).language;
      localize(f === form ? modal : f.closest(".booking-demo") || f, langCode(language));
      const header = document.querySelector('[data-booking-text="inlineTitle"]');
      if (f === inlineForm && header) {
        header.textContent = COPY[langCode(language)].inlineTitle;
        header.lang = langCode(language);
      }
    }

    window.setBookingPreviewLanguage = value => {
      language = languageValue(value);
      [form, inlineForm].filter(Boolean).forEach(f => {
        setField(f, "language", language);
        languageChanged(f);
      });
    };

    function updateUrgent(f) {
      const isUrgent = selection(f).visitType === URGENT;
      f.querySelectorAll("[data-booking-urgent]").forEach(el => { el.hidden = !isUrgent; });
    }

    function restoreSample(f) {
      f.querySelectorAll("[data-demo-contact]").forEach(field => {
        if (Object.prototype.hasOwnProperty.call(SAMPLE,field.name)) {
          field.value = SAMPLE[field.name];
          field.readOnly = true;
        }
      });
      const guard = f.querySelector("[data-sample-guard]");
      if (guard) guard.hidden = true;
    }

    function validSample(f) {
      const fields = [...f.querySelectorAll("[data-demo-contact]")];
      const safe = fields.length === Object.keys(SAMPLE).length &&
        fields.every(field => field.readOnly && SAMPLE[field.name] === field.value);
      if (!safe) {
        const guard = f.querySelector("[data-sample-guard]");
        if (guard) { guard.hidden = false; focus(guard.querySelector("button")); }
      }
      return safe;
    }

    function initForm(f) {
      restoreSample(f);
      setField(f, "language", language);
      languageChanged(f);
      updateUrgent(f);
      f.addEventListener("change", event => {
        if (event.target.name === "language") languageChanged(f);
        if (event.target.name === "visitType") updateUrgent(f);
      });
      f.querySelector("[data-restore-sample]")?.addEventListener("click", () => {
        restoreSample(f); focus(f.querySelector("[data-demo-contact]"));
      });
    }

    function receiptRef(s) {
      let hash = 2166136261;
      for (const ch of JSON.stringify(s)) { hash ^= ch.charCodeAt(0); hash = Math.imul(hash,16777619); }
      return "DEMO-" + (hash >>> 0).toString(16).toUpperCase().padStart(8,"0");
    }

    function showReceipt(container, s, edit, dark) {
      const code = langCode(s.language), words = COPY[code];
      const data = [
        [words.visit, displayValue("visitType",s.visitType,code)],
        [words.day, displayValue("preferredDay",s.preferredDay,code)],
        [words.time, displayValue("preferredTime",s.preferredTime,code)],
        [words.language, displayValue("language",s.language,code)],
        [words.contact, `${SAMPLE.fullName} · ${SAMPLE.phone}`],
        [words.reference, receiptRef(s)]
      ];
      const summary = ["Cedar Grove Family Dentistry — Design preview", ...data.map(row=>row.join(": ")),words.receiptTruth].join("\n");
      const btn = dark ? "pill-btn pill-btn--light" : "pill-btn";
      container.innerHTML = `<div class="booking-receipt" data-booking-receipt lang="${code}">
        <span class="eyebrow ${dark ? "eyebrow--light" : ""}">${escapeHtml(words.previewEyebrow)}</span>
        <h3 data-receipt-heading tabindex="-1" style="margin:10px 0;font-size:clamp(1.45rem,4vw,1.95rem);color:inherit;">${escapeHtml(words.receiptTitle)}</h3>
        <p style="margin:10px 0 16px;">${escapeHtml(words.receiptBody)} <strong>${escapeHtml(words.receiptTruth)}</strong></p>
        <dl style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:12px 0 20px;">
        ${data.map(([k,v])=>`<div><dt style="font-size:.83rem;">${escapeHtml(k)}</dt><dd style="margin:3px 0 0;overflow-wrap:anywhere;font-weight:600;">${escapeHtml(v)}</dd></div>`).join("")}</dl>
        <div style="display:flex;flex-wrap:wrap;gap:10px;">
          <a class="${btn}" href="https://cedargrove.example.invalid/" target="_blank" rel="noopener">${escapeHtml(words.official)}</a>
          <button class="${btn}" type="button" data-edit-request>${escapeHtml(words.edit)}</button>
          <button class="${btn}" type="button" data-copy-v3>${escapeHtml(words.copy)}</button>
        </div>
        <p style="font-size:.88rem;margin:16px 0 0;">${escapeHtml(words.receiptUrgent)} <a href="tel:7705550136" style="color:inherit;text-decoration:underline;">770-555-0136</a>.</p>
      </div>`;
      container.querySelector("[data-edit-request]").addEventListener("click",edit);
      const copy = container.querySelector("[data-copy-v3]");
      if (!navigator.clipboard?.writeText) copy.hidden = true;
      else copy.addEventListener("click", async () => {
        try { await navigator.clipboard.writeText(summary); copy.textContent = words.copied; }
        catch { copy.textContent = words.copyFail; }
      });
      container.hidden = false; container.style.display = "";
    }

    function goStep(n, moveFocus = true) {
      if (!modal) return;
      step = n;
      modal.querySelectorAll("[data-booking-step]").forEach(pane => {
        const active = Number(pane.dataset.bookingStep) === n;
        pane.classList.toggle("is-active",active);
        pane.hidden = !active; pane.inert = !active;
        if (active && moveFocus) focus(pane.querySelector("[data-step-heading], [data-receipt-heading]") || pane);
      });
      if (moveFocus) modal.querySelector(".modal-dialog")?.scrollTo({ top: 0, behavior: "auto" });
    }

    function openModal(trigger) {
      if (!modal || overlay) return;
      const candidate = visible(trigger) ? trigger : document.activeElement;
      const returnFocus = visible(candidate) ? candidate : document.querySelector("[data-mobile-open]");
      const inertStates = [...document.body.children]
        .filter(el=>el !== modal && !["SCRIPT","STYLE"].includes(el.tagName))
        .map(el=>[el,el.inert]);
      overlay = { returnFocus, inertStates, overflow: document.body.style.overflow, trigger };
      modal.hidden = false; modal.inert = false;
      modal.setAttribute("aria-hidden","false");
      modal.classList.add("is-open");
      for (const [el] of inertStates) el.inert = true;
      document.body.style.overflow = "hidden";
      if (trigger?.getAttribute("aria-controls") === "booking-modal") trigger.setAttribute("aria-expanded","true");
      focus(modal.querySelector("[data-step-heading]") || focusables(modal)[0] || modal);
    }

    function closeModal() {
      if (!modal || !overlay) return;
      const state = overlay; overlay = null;
      modal.classList.remove("is-open"); modal.hidden = true; modal.inert = true;
      modal.setAttribute("aria-hidden","true");
      for (const [el, prior] of state.inertStates) el.inert = prior;
      document.body.style.overflow = state.overflow;
      if (state.trigger?.getAttribute("aria-controls") === "booking-modal") state.trigger.setAttribute("aria-expanded","false");
      const fallbacks = [state.returnFocus, document.querySelector("[data-mobile-open]"),
        ...document.querySelectorAll("header [data-open-booking]")];
      focus(fallbacks.find(visible));
    }

    document.addEventListener("keydown",event => {
      if (!overlay) return;
      if (event.key === "Escape") { event.preventDefault(); event.stopImmediatePropagation(); closeModal(); return; }
      if (event.key !== "Tab") return;
      const stops = focusables(modal), current = document.activeElement;
      if (!stops.length) { event.preventDefault(); focus(modal); return; }
      if (event.shiftKey && (current === stops[0] || !modal.contains(current))) {
        event.preventDefault(); focus(stops[stops.length-1]);
      } else if (!event.shiftKey && (current === stops[stops.length-1] || !modal.contains(current))) {
        event.preventDefault(); focus(stops[0]);
      }
    },true);
    document.addEventListener("focusin",event => {
      if (overlay && !modal.contains(event.target)) focus(focusables(modal)[0] || modal);
    });

    // Initialize page-local forms independently of modal existence.
    if (form && modal) {
      modal.hidden = true; modal.inert = true; modal.setAttribute("aria-hidden","true");
      form.addEventListener("submit",e => {
        e.preventDefault();
        if (step === 1) { goStep(2); return; }
        if (step !== 2 || !validSample(form) || !confirmBox) return;
        showReceipt(confirmBox,selection(form),()=>goStep(1),true);
        goStep(3);
      });
      modal.querySelector("[data-step-next]")?.addEventListener("click",()=>goStep(2));
      modal.querySelector("[data-step-prev]")?.addEventListener("click",()=>goStep(1));
      modal.querySelector("[data-booking-close]")?.addEventListener("click",closeModal);
      modal.addEventListener("click",e=>{ if (e.target===modal) closeModal(); });
      initForm(form); goStep(1,false);
      const submit = form.querySelector('button[type="submit"]');
      if (submit) submit.disabled = false;
    }
    if (inlineForm && inlineOut) {
      inlineForm.addEventListener("submit",e => {
        e.preventDefault();
        if (!validSample(inlineForm)) return;
        showReceipt(inlineOut,selection(inlineForm),()=>{
          inlineOut.hidden=true; inlineOut.style.display="none";
          inlineForm.hidden=false; inlineForm.style.display="grid";
          focus(inlineForm.querySelector("[name=visitType]"));
        },false);
        inlineForm.hidden=true; inlineForm.style.display="none";
        focus(inlineOut.querySelector("[data-receipt-heading]"));
      });
      initForm(inlineForm);
      const submit=inlineForm.querySelector('button[type="submit"]');
      if (submit) submit.disabled=false;
    }

    window.openBookingModal = (presetService = "", presetLang = "", trigger = null) => {
      if (presetLang) language = languageValue(presetLang);
      if (modal && form) {
        if (overlay) return;
        form.reset(); restoreSample(form);
        setField(form,"visitType",serviceValue(presetService));
        setField(form,"language",language);
        languageChanged(form); updateUrgent(form);
        goStep(1,false); openModal(trigger);
        if (serviceValue(presetService) === URGENT) focus(form.querySelector("[data-booking-urgent] a"));
      } else if (inlineForm) {
        if (inlineOut) { inlineOut.hidden=true; inlineOut.style.display="none"; }
        inlineForm.hidden=false; inlineForm.style.display="grid";
        if (presetService) setField(inlineForm,"visitType",serviceValue(presetService));
        setField(inlineForm,"language",language); languageChanged(inlineForm); updateUrgent(inlineForm);
        document.getElementById("booking-demo")?.scrollIntoView({behavior:"auto",block:"start"});
        focus(inlineForm.querySelector("[name=visitType]"));
      } else {
        location.href = "book.html" + (langCode(language)==="ko" ? "?lang=ko" : "") + "#booking-demo";
      }
    };
    document.addEventListener("click",event => {
      const opener = event.target.closest("[data-open-booking]");
      if (!opener) return;
      event.preventDefault();
      window.openBookingModal(opener.getAttribute("data-service") || "",
        opener.getAttribute("data-lang") || "",opener);
    });
  }

  function initMotion() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    // Progressive enhancement: content is never hidden awaiting a library.
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) return;
        observer.unobserve(target);
        if (target.getBoundingClientRect().top <= 0 || !target.animate) return;
        target.animate([{ transform: "translateY(7px)" }, { transform: "translateY(0)" }],
          { duration: 360, easing: "cubic-bezier(.22,1,.36,1)" });
      });
    }, { threshold: .08 });
    document.querySelectorAll("[data-reveal]").forEach((el) => {
      if (el.getBoundingClientRect().top > window.innerHeight && !el.parentElement?.closest("[data-reveal]")) observer.observe(el);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initDrawer();
    initHeroCarousel();
    initAccordions();
    initSmileStudio();
    initTeamSlider();
    initMembershipCalculator();
    initInsuranceFilter();
    initBookingSystem();
    initMotion();
  });
})();
