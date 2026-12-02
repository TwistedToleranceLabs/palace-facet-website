/* ==========================================================================
   Cedar Grove Family Dentistry — Luxury Motion, Kid Storybook & Interactive Tools
   ========================================================================== */

(() => {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     1. Header Scroll State + Lenis + Kulik Champagne Circle Expansion
     ------------------------------------------------------------------------ */
  function initScrollAndMotion() {
    const header = document.querySelector(".site-header");
    const dock = document.querySelector(".quick-dock");
    const footer = document.querySelector(".site-footer");
    if (header || dock) {
      const onScroll = () => {
        if (header) header.classList.toggle("is-scrolled", window.scrollY > 24);
        if (dock) {
          const footerVisible = footer
            ? footer.getBoundingClientRect().top < window.innerHeight - 16
            : false;
          dock.classList.toggle("is-visible", window.scrollY > 380 && !footerVisible);
        }
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
    }

    if (prefersReduced) return;

    let lenis = null;
    if (window.Lenis) {
      lenis = new window.Lenis({
        duration: 1.05,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true
      });
      if (window.gsap && window.ScrollTrigger) {
        lenis.on("scroll", window.ScrollTrigger.update);
        window.gsap.ticker.add((time) => lenis.raf(time * 1000));
        window.gsap.ticker.lagSmoothing(0);
      } else {
        function raf(time) {
          lenis.raf(time);
          requestAnimationFrame(raf);
        }
        requestAnimationFrame(raf);
      }
    }

    if (window.gsap && window.ScrollTrigger) {
      const { gsap, ScrollTrigger } = window;
      gsap.registerPlugin(ScrollTrigger);

      // Kulik expanding champagne circle transition
      const circleBg = document.querySelector(".circle-expand-bg");
      if (circleBg) {
        gsap.fromTo(
          circleBg,
          { scale: 0.7 },
          {
            scale: 12,
            ease: "none",
            scrollTrigger: {
              trigger: ".circle-interlude",
              start: "top 85%",
              end: "bottom 20%",
              scrub: 0.6
            }
          }
        );
      }

      // Gentle entrance motion (never fades text to unreadable levels)
      gsap.utils.toArray("[data-reveal]").forEach((el) => {
        gsap.from(el, {
          y: 18,
          duration: 0.65,
          ease: "power2.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: el,
            start: "top 95%",
            once: true
          }
        });
      });

      // Scroll-along Oakley the Smiling Tooth companion in Kids section
      const oakley = document.getElementById("oakley-buddy");
      const kidsTrail = document.getElementById("kids-adventure");
      if (oakley && kidsTrail) {
        gsap.to(oakley, {
          x: () => Math.max(0, kidsTrail.clientWidth - 130),
          y: -10,
          rotation: 8,
          ease: "none",
          scrollTrigger: {
            trigger: kidsTrail,
            start: "top 85%",
            end: "bottom 25%",
            scrub: 0.7
          }
        });
      }
    }
  }

  /* ------------------------------------------------------------------------
     2. 3-Ribbon Champagne & Slate Page Transitions
     ------------------------------------------------------------------------ */
  function initCurtainNavigation() {
    const curtain = document.getElementById("page-curtain");
    if (!curtain || prefersReduced || !window.gsap) return;

    const ribbons = curtain.querySelectorAll(".curtain-ribbon");
    const mark = curtain.querySelector(".curtain-mark");

    document.querySelectorAll("a[href]").forEach((link) => {
      const href = link.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("tel:") || href.startsWith("mailto:")) return;
      if (link.target === "_blank" || href.startsWith("http")) return;

      link.addEventListener("click", (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        curtain.classList.add("is-active");
        const tl = window.gsap.timeline({
          onComplete: () => {
            window.location.href = href;
          }
        });
        tl.to(ribbons, {
          y: "0%",
          duration: 0.38,
          stagger: 0.06,
          ease: "power3.inOut"
        }).to(mark, { opacity: 1, duration: 0.14 }, "-=0.12");
      });
    });
  }

  /* ------------------------------------------------------------------------
     3. Mobile Navigation Drawer & Booking Modal Drawer
     ------------------------------------------------------------------------ */
  function initDrawersAndModals() {
    const menuBtn = document.querySelector("[data-mobile-open]");
    const mobileNav = document.getElementById("mobile-nav");
    const mobileClose = document.querySelector("[data-mobile-close]");
    if (menuBtn && mobileNav) {
      const setMobile = (open) => {
        mobileNav.classList.toggle("is-open", open);
        menuBtn.setAttribute("aria-expanded", String(open));
        document.body.style.overflow = open ? "hidden" : "";
      };
      menuBtn.addEventListener("click", (e) => {
        e.preventDefault();
        setMobile(true);
      });
      if (mobileClose) mobileClose.addEventListener("click", () => setMobile(false));
      mobileNav.addEventListener("click", (e) => {
        if (e.target === mobileNav || e.target.closest("a")) setMobile(false);
      });
    }

    const modal = document.getElementById("booking-modal");
    const modalClose = document.getElementById("modal-close");
    if (modal) {
      window.openBookingDrawer = (servicePreset, languagePreset) => {
        if (servicePreset) {
          const targetRadio = modal.querySelector(`input[name="visitType"][value="${servicePreset}"]`);
          if (targetRadio) targetRadio.checked = true;
        }
        if (languagePreset) {
          const langSelect = modal.querySelector('select[name="language"]');
          if (langSelect) langSelect.value = languagePreset;
        }
        modal.classList.add("is-open");
        document.body.style.overflow = "hidden";
        const firstInput = modal.querySelector('input[type="text"], input[name="fullName"]');
        if (firstInput) setTimeout(() => firstInput.focus(), 60);
      };

      const closeModal = () => {
        modal.classList.remove("is-open");
        document.body.style.overflow = "";
      };

      document.querySelectorAll("[data-open-booking]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.preventDefault();
          window.openBookingDrawer(
            btn.getAttribute("data-service") || "",
            btn.getAttribute("data-lang") || ""
          );
        });
      });

      if (modalClose) modalClose.addEventListener("click", closeModal);
      modal.addEventListener("click", (e) => {
        if (e.target === modal) closeModal();
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          closeModal();
          if (mobileNav && mobileNav.classList.contains("is-open")) {
            mobileNav.classList.remove("is-open");
            if (menuBtn) menuBtn.setAttribute("aria-expanded", "false");
            document.body.style.overflow = "";
          }
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     4. Kid-Captivating "Shine the 5 Little Smiles" Interactive Storybook
     ------------------------------------------------------------------------ */
  const BOOKING_API_URL = "https://g3rxwuwlkzxxknvkm77t3wsqb40xnhyv.lambda-url.us-east-2.on.aws/";

  const KID_MILESTONES = [
    {
      title: "1. Front Giggle — Living-Room Welcome",
      story:
        "Kids start in our cozy sage living room with pink children's chairs, wooden toys, and soft natural light — zero harsh hospital buzzers."
    },
    {
      title: "2. Sparkle Canine — Tell, Show & Do",
      story:
        "We let curious little hands touch the tiny tooth mirror and 'Mr. Thirsty' straw first, explaining every step in cheerful, gentle words."
    },
    {
      title: "3. Crunchy Molar — Parents Always Welcome",
      story:
        "Moms and dads are welcome right beside the chair so children feel safe, heard, and proud of their brave checkup."
    },
    {
      title: "4. Sunny Smile — Calm Laughing Air",
      story:
        "If a child feels extra nervous, gentle nitrous oxide helps them relax while watching their visit fly by without discomfort."
    },
    {
      title: "5. Super Star — Protective Cavity Shields",
      story:
        "Quick, painless dental sealants and gentle fluoride keep growing back teeth cavity-free — plus our $299/yr Child Plan covers 2 cleanings!"
    }
  ];

  function drawBraveCertificate(childName) {
    const name = (childName || "").trim() || "Brave Explorer";
    const c = document.createElement("canvas");
    c.width = 1200;
    c.height = 850;
    const ctx = c.getContext("2d");

    // Warm ivory luxury background
    ctx.fillStyle = "#FAF8F4";
    ctx.fillRect(0, 0, 1200, 850);

    // Double architectural borders
    ctx.strokeStyle = "#263B3D";
    ctx.lineWidth = 10;
    ctx.strokeRect(32, 32, 1136, 786);
    ctx.strokeStyle = "#D4C4A8";
    ctx.lineWidth = 3;
    ctx.strokeRect(52, 52, 1096, 746);

    // Crest arch emblem at top center
    ctx.fillStyle = "#263B3D";
    ctx.beginPath();
    ctx.arc(600, 140, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#D4C4A8";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(600, 146, 22, Math.PI, 0);
    ctx.lineTo(622, 166);
    ctx.moveTo(578, 146);
    ctx.lineTo(578, 166);
    ctx.stroke();

    // Header text
    ctx.textAlign = "center";
    ctx.fillStyle = "#8A6E4B";
    ctx.font = '500 22px "Jost", sans-serif';
    ctx.fillText("CEDAR GROVE FAMILY DENTISTRY  ·  NEWNAN, GEORGIA", 600, 232);

    ctx.fillStyle = "#263B3D";
    ctx.font = '600 62px "Cormorant Garamond", Georgia, serif';
    ctx.fillText("Brave Smile Explorer", 600, 310);

    ctx.fillStyle = "#4E6062";
    ctx.font = '400 26px "Jost", sans-serif';
    ctx.fillText("This certificate is proudly awarded to", 600, 382);

    // Child's name
    ctx.fillStyle = "#8A6E4B";
    ctx.font = 'italic 600 76px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(name, 600, 474);

    // Underline rule
    ctx.strokeStyle = "#D4C4A8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(310, 498);
    ctx.lineTo(890, 498);
    ctx.stroke();

    ctx.fillStyle = "#263B3D";
    ctx.font = '400 24px "Jost", sans-serif';
    ctx.fillText(
      "For shining all five smiles and showing courage, curiosity, and bright teeth",
      600,
      560
    );
    ctx.fillText("ahead of your calm visit with Dr. Adrian Park, DMD & our Newnan team.", 600, 598);

    // Five golden stars
    ctx.fillStyle = "#D4C4A8";
    ctx.font = "38px serif";
    ctx.fillText("★   ★   ★   ★   ★", 600, 668);

    // Footer line
    ctx.fillStyle = "#4E6062";
    ctx.font = '500 18px "Jost", sans-serif';
    ctx.fillText("120 Demo Lane, Newnan, GA 30265  ·  770-555-0136  ·  Bring this to your visit!", 600, 745);

    return c.toDataURL("image/png");
  }

  function initKidsInteractive() {
    const root = document.getElementById("kids-adventure");
    if (!root) return;

    const buttons = root.querySelectorAll("[data-smile-index]");
    const storyTitle = root.querySelector("[data-kid-story-title]");
    const storyText = root.querySelector("[data-kid-story-text]");
    const countBadge = root.querySelector("[data-kid-count]");
    const celebration = root.querySelector("[data-kid-celebration]");
    const resetBtn = root.querySelector("[data-kid-reset]");
    const certBox = root.querySelector("[data-cert-box]");
    const certToggle = root.querySelector("[data-cert-toggle]");
    const certNameInput = root.querySelector("#kid-cert-name");
    const certGenBtn = root.querySelector("[data-kid-cert-btn]");
    const certPreview = root.querySelector("[data-cert-preview]");

    const shined = new Set();

    function updateProgress(idx) {
      const item = KID_MILESTONES[idx];
      if (item && storyTitle && storyText) {
        storyTitle.textContent = item.title;
        storyText.textContent = item.story;
      }
      if (countBadge) countBadge.textContent = `${shined.size} of 5 smiles shined`;
      const unlocked = shined.size === 5;
      if (celebration) celebration.classList.toggle("is-visible", unlocked);
      if (certBox && unlocked) certBox.classList.add("is-visible");
    }

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-smile-index"));
        shined.add(idx);
        btn.classList.add("is-shined", "is-popping");
        btn.setAttribute("aria-pressed", "true");
        setTimeout(() => btn.classList.remove("is-popping"), 550);
        updateProgress(idx);
      });
    });

    if (certToggle && certBox) {
      certToggle.addEventListener("click", () => {
        certBox.classList.toggle("is-visible");
      });
    }

    if (certGenBtn) {
      certGenBtn.addEventListener("click", () => {
        const dataUrl = drawBraveCertificate(certNameInput ? certNameInput.value : "");
        if (certPreview) {
          certPreview.src = dataUrl;
          certPreview.classList.add("is-visible");
        }
        const a = document.createElement("a");
        a.href = dataUrl;
        a.download = "Oak-Hill-Brave-Smile-Certificate.png";
        document.body.appendChild(a);
        a.click();
        a.remove();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        shined.clear();
        buttons.forEach((b) => {
          b.classList.remove("is-shined");
          b.setAttribute("aria-pressed", "false");
        });
        updateProgress(0);
      });
    }
  }

  /* ------------------------------------------------------------------------
     4B. Clinical Results Before & After Drag-Compare Slider
     ------------------------------------------------------------------------ */
  const CLINICAL_CASES = {
    case1: {
      before: "media/case1-before.jpg",
      after: "media/case1-after.jpg",
      title: "Conservative Front-Tooth Restoration (Crowns & Veneers)",
      caption:
        "Dr. Adrian Park replaced an older protruding crown and balanced four malaligned upper front teeth using minimally prepared crowns on #8–#9 and ceramic veneers on #7 and #10.",
      hasBridgeToggle: false
    },
    case2: {
      before: "media/case2-before.jpg",
      after: "media/case2-after.jpg",
      bridge: "media/case2-bridge.jpg",
      title: "Youth Front-Tooth Replacement (3D-Printed Maryland Bridge)",
      caption:
        "To restore a front tooth lost in a skateboarding accident without grinding healthy adjacent teeth, Dr. Park fabricated a custom 3D-printed Maryland bridge preserving space for a future implant.",
      hasBridgeToggle: true
    }
  };

  function initBeforeAfterGallery() {
    document.querySelectorAll("[data-ba-gallery]").forEach((gallery) => {
      const stage = gallery.querySelector("[data-ba-stage]");
      const range = gallery.querySelector("[data-ba-range]");
      const beforeImg = gallery.querySelector("[data-ba-before-img]");
      const afterImg = gallery.querySelector("[data-ba-after-img]");
      const titleEl = gallery.querySelector("[data-ba-title]");
      const capEl = gallery.querySelector("[data-ba-caption]");
      const caseBtns = gallery.querySelectorAll("[data-ba-case]");
      const bridgeBtn = gallery.querySelector("[data-ba-bridge-btn]");
      const bridgeModalImg = gallery.querySelector("[data-ba-bridge-img]");

      if (!stage || !range || !beforeImg || !afterImg) return;

      let activeKey = "case1";
      let showingBridge = false;

      function setPos(val) {
        stage.style.setProperty("--pos", `${val}%`);
      }

      function selectCase(key) {
        const data = CLINICAL_CASES[key];
        if (!data) return;
        activeKey = key;
        showingBridge = false;
        beforeImg.src = data.before;
        afterImg.src = data.after;
        if (titleEl) titleEl.textContent = data.title;
        if (capEl) capEl.textContent = data.caption;
        caseBtns.forEach((b) =>
          b.classList.toggle("is-active", b.getAttribute("data-ba-case") === key)
        );
        if (bridgeBtn) {
          bridgeBtn.style.display = data.hasBridgeToggle ? "inline-flex" : "none";
          bridgeBtn.textContent = "Inspect 3D-Printed Bridge";
        }
        if (bridgeModalImg) bridgeModalImg.style.display = "none";
        range.value = "50";
        setPos(50);
      }

      range.addEventListener("input", (e) => setPos(e.target.value));
      caseBtns.forEach((b) =>
        b.addEventListener("click", () => selectCase(b.getAttribute("data-ba-case")))
      );

      if (bridgeBtn && bridgeModalImg) {
        bridgeBtn.addEventListener("click", () => {
          showingBridge = !showingBridge;
          bridgeModalImg.style.display = showingBridge ? "block" : "none";
          bridgeBtn.textContent = showingBridge
            ? "Hide 3D Bridge Detail"
            : "Inspect 3D-Printed Bridge";
        });
      }

      selectCase("case1");
    });
  }

  /* ------------------------------------------------------------------------
     5. Interactive 6-Pillar Care Explorer
     ------------------------------------------------------------------------ */
  const CARE_PILLARS = {
    family: {
      eyebrow: "Family & Preventive Care",
      title: "Unhurried cleanings & gentle care for every age.",
      summary:
        "From a child's first gentle exam to lifelong preventive cleanings, Dr. Park explains every X-ray clearly with zero rushed recommendations.",
      items: [
        "Dental Exams & Cleanings",
        "Family Dentistry",
        "Children's Dental Care",
        "Dental Sealants",
        "Oral Cancer Screening",
        "Custom Mouth Guards"
      ],
      preset: "Family Cleaning & Exam"
    },
    emergency: {
      eyebrow: "Emergency & Comfort Care",
      title: "Same-week relief for toothaches, chips & anxiety.",
      summary:
        "Sudden pain or a broken tooth shouldn't wait weeks. We reserve focused time Monday through Thursday and offer nitrous oxide & oral conscious sedation.",
      items: [
        "Emergency Dental Care",
        "Root Canal Therapy (Front, Premolar & Molar)",
        "Gentle Tooth Extractions",
        "Nitrous Oxide Sedation",
        "Oral Conscious Sedation"
      ],
      preset: "Emergency / Tooth Pain"
    },
    restorative: {
      eyebrow: "Restorative Craft",
      title: "Conservative restorations built like architecture.",
      summary:
        "Drawing on his background in architecture, Dr. Park repairs worn, fractured, or decayed teeth conservatively so natural tooth structure stays strong.",
      items: [
        "Tooth-Colored Fillings",
        "Porcelain Dental Crowns",
        "Conservative Dental Bonding",
        "Custom Bridges"
      ],
      preset: "Restorative / Crown / Filling"
    },
    implants: {
      eyebrow: "Implants & Missing Teeth",
      title: "3D-guided implant precision with transparent start pricing.",
      summary:
        "Evaluate bone volume and exact tooth replacement options with our $49 3D CBCT Implant Consultation before committing to treatment.",
      items: [
        "Single Dental Implants ($49 3D Consult)",
        "Implant-Supported Dentures",
        "All-on-X Full-Arch Solutions",
        "Full & Partial Dentures",
        "Dental Bridges"
      ],
      preset: "$49 3D Implant Consult"
    },
    cosmetic: {
      eyebrow: "Cosmetic Dentistry",
      title: "Natural-looking brightness & porcelain harmony.",
      summary:
        "Subtle enhancements tailored to your facial proportions — including single-visit $449 GLO whitening and custom porcelain veneers.",
      items: [
        "GLO In-Office Teeth Whitening ($449)",
        "Custom Porcelain Veneers",
        "Conservative Cosmetic Bonding"
      ],
      preset: "$449 GLO Whitening"
    },
    aligners: {
      eyebrow: "Clear Aligners & Braces",
      title: "Digital 3D intraoral scanning — zero goopy putty impressions.",
      summary:
        "Straighten crowding or orthodontic relapse discreetly with SureSmile and OrthoFX clear aligners or braces.",
      items: [
        "SureSmile Clear Aligners",
        "OrthoFX Clear Aligners",
        "3D Intraoral Modeling",
        "Traditional Dental Braces"
      ],
      preset: "Clear Aligners / Braces"
    }
  };

  function initCareExplorer() {
    const root = document.getElementById("care-explorer");
    if (!root) return;

    const tabs = root.querySelectorAll("[data-pillar-tab]");
    const eyebrowEl = root.querySelector("[data-ce-eyebrow]");
    const titleEl = root.querySelector("[data-ce-title]");
    const summaryEl = root.querySelector("[data-ce-summary]");
    const tagsEl = root.querySelector("[data-ce-tags]");
    const ctaBtn = root.querySelector("[data-ce-cta]");

    function render(key) {
      const data = CARE_PILLARS[key];
      if (!data) return;
      tabs.forEach((t) => {
        const active = t.getAttribute("data-pillar-tab") === key;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });
      eyebrowEl.textContent = data.eyebrow;
      titleEl.textContent = data.title;
      summaryEl.textContent = data.summary;
      tagsEl.innerHTML = data.items.map((item) => `<span class="care-list-tag">${item}</span>`).join("");
      if (ctaBtn) ctaBtn.setAttribute("data-service", data.preset);
    }

    tabs.forEach((tab) => tab.addEventListener("click", () => render(tab.getAttribute("data-pillar-tab"))));
    render("family");
  }

  /* ------------------------------------------------------------------------
     6. Cedar Grove Smiles Family Calculator & Georgia-First Insurance Search
     ------------------------------------------------------------------------ */
  function initMembershipCalculator() {
    const calc = document.getElementById("membership-calc");
    if (!calc) return;

    const state = { adult: 2, child: 2, perio: 0 };
    const PRICES = { adult: 399, child: 299, perio: 299 };
    const EST_RETAIL = { adult: 620, child: 495, perio: 640 };

    const totalEl = calc.querySelector("[data-calc-total]");
    const savingsEl = calc.querySelector("[data-calc-savings]");
    const monthlyEl = calc.querySelector("[data-calc-monthly]");

    function update() {
      const total = state.adult * PRICES.adult + state.child * PRICES.child + state.perio * PRICES.perio;
      const retail = state.adult * EST_RETAIL.adult + state.child * EST_RETAIL.child + state.perio * EST_RETAIL.perio;
      const savings = Math.max(0, retail - total);
      const monthly = Math.round(total / 12);

      Object.keys(state).forEach((k) => {
        const countNode = calc.querySelector(`[data-count="${k}"]`);
        if (countNode) countNode.textContent = state[k];
      });

      if (totalEl) totalEl.textContent = `$${total.toLocaleString()}/yr`;
      if (savingsEl) savingsEl.textContent = `~$${savings.toLocaleString()}/yr`;
      if (monthlyEl) monthlyEl.textContent = `Approx. $${monthly}/month equivalent`;
    }

    calc.querySelectorAll("[data-step]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const plan = btn.getAttribute("data-plan");
        const dir = Number(btn.getAttribute("data-step"));
        state[plan] = Math.max(0, Math.min(8, state[plan] + dir));
        update();
      });
    });

    update();
  }

  const ACCEPTED_INSURERS = [
    { name: "Medicare Advantage (Many Plans)", priority: true },
    { name: "VA Community Care Network (VACCN)", priority: true },
    { name: "Anthem / BCBS of Georgia", priority: true },
    { name: "Delta / DenteMax & Associated Brands", priority: false },
    { name: "Aetna", priority: false },
    { name: "Cigna", priority: false },
    { name: "MetLife", priority: false },
    { name: "Guardian", priority: false },
    { name: "Humana", priority: false },
    { name: "UnitedHealthcare (UHC)", priority: false },
    { name: "United Concordia", priority: false },
    { name: "Ameritas", priority: false },
    { name: "Principal", priority: false },
    { name: "GEHA", priority: false },
    { name: "Connection Dental", priority: false },
    { name: "Always Care (Unum / Starmount)", priority: false },
    { name: "DNOA / Dearborn National", priority: false },
    { name: "Sun Life Financial", priority: false },
    { name: "Lincoln Financial", priority: false },
    { name: "Kaiser Permanente", priority: false },
    { name: "Capital BlueCross", priority: false },
    { name: "Careington International", priority: false },
    { name: "Altus Dental", priority: false },
    { name: "Best Life and Health", priority: false },
    { name: "Dominion National", priority: false },
    { name: "FCE Benefit Administrators", priority: false },
    { name: "Foundation for Medical Care", priority: false },
    { name: "GeoBlue", priority: false },
    { name: "Luminare Health (Coresource / Trustmark)", priority: false },
    { name: "Med-Pay Inc.", priority: false },
    { name: "Merchants Benefit Administration", priority: false },
    { name: "NRECA", priority: false },
    { name: "NovaNet Inc.", priority: false },
    { name: "Pequot Plus", priority: false },
    { name: "Personify Health", priority: false },
    { name: "Point C (Mid America Benefits)", priority: false },
    { name: "Preferred Health Professionals", priority: false },
    { name: "Solstice Benefits", priority: false },
    { name: "Starmount", priority: false },
    { name: "TransWestern Insurance Administrators", priority: false },
    { name: "TriStar Benefit Administrators", priority: false },
    { name: "UMR", priority: false }
  ];

  function initInsuranceSearch() {
    const input = document.getElementById("insurer-search");
    const list = document.getElementById("insurer-list");
    const status = document.getElementById("insurer-status");
    if (!input || !list) return;

    function render(query) {
      const q = (query || "").trim().toLowerCase();
      const matches = q
        ? ACCEPTED_INSURERS.filter((item) => item.name.toLowerCase().includes(q))
        : ACCEPTED_INSURERS;

      if (!matches.length) {
        list.innerHTML =
          '<span class="insurer-chip">No exact name match — call 770-555-0136 and our Newnan desk will verify your PPO benefits for free.</span>';
      } else {
        list.innerHTML = matches
          .map((m) => `<span class="insurer-chip ${m.priority || q ? "is-highlight" : ""}">${m.name}</span>`)
          .join("");
      }

      if (status) {
        status.textContent = q
          ? `Showing ${matches.length} verified match${matches.length === 1 ? "" : "es"} for "${query.trim()}".`
          : `Showing ${ACCEPTED_INSURERS.length} listed networks & benefit administrators (plus most PPO plans).`;
      }
    }

    input.addEventListener("input", (e) => render(e.target.value));
    render("");
  }

  /* ------------------------------------------------------------------------
     7. Kulik FAQ Accordion & Working Appointment Forms
     ------------------------------------------------------------------------ */
  function initFaqAccordion() {
    document.querySelectorAll("[data-faq-trigger]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const expanded = btn.getAttribute("aria-expanded") === "true";
        const targetId = btn.getAttribute("aria-controls");
        const panel = targetId ? document.getElementById(targetId) : null;
        btn.setAttribute("aria-expanded", String(!expanded));
        if (panel) panel.classList.toggle("is-open", !expanded);
      });
    });
  }

  function escapeHtml(str) {
    return str
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  function initBookingForms() {
    document.querySelectorAll("[data-booking-form]").forEach((form) => {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!form.checkValidity()) {
          form.reportValidity();
          return;
        }
        const fd = new FormData(form);
        const submitBtn = form.querySelector('button[type="submit"]');
        const origLabel = submitBtn ? submitBtn.textContent : "Submit Request";
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = "Submitting Request...";
        }

        const payload = {
          fullName: String(fd.get("fullName") || "Patient").trim(),
          phone: String(fd.get("phone") || "").trim(),
          email: String(fd.get("email") || "").trim(),
          visitType: String(fd.get("visitType") || "Family Cleaning & Exam"),
          preferredDay: String(fd.get("preferredDay") || "Monday (9 AM – 6 PM)"),
          language: String(fd.get("language") || "English"),
          notes: String(fd.get("notes") || "").trim(),
          pageSource: window.location.pathname || "/index.html"
        };

        const confirmBox = form.parentElement.querySelector("[data-form-confirm]");
        let receipt = null;

        try {
          const res = await fetch(BOOKING_API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
          });
          if (res.ok) {
            receipt = await res.json();
          }
        } catch {
          receipt = null;
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = origLabel;
          }
        }

        const summaryText = `Reference: ${receipt?.ref || "LOCAL-SUMMARY"}\nCedar Grove Family Dentistry\nName: ${payload.fullName}\nPhone: ${payload.phone}\nEmail: ${payload.email || "Not provided"}\nVisit: ${payload.visitType}\nPreferred Window: ${payload.preferredDay}\nLanguage: ${payload.language}\nNotes: ${payload.notes}`;

        if (confirmBox) {
          if (receipt && receipt.ok) {
            confirmBox.innerHTML = `
              <strong>Request Received — Reference #${escapeHtml(receipt.ref)}</strong>
              <p style="margin:0;font-size:0.92rem;">
                ${escapeHtml(payload.fullName)} &middot; ${escapeHtml(payload.visitType)} &middot; ${escapeHtml(payload.preferredDay)} (${escapeHtml(payload.language)})
              </p>
              <p style="margin:0;font-size:0.84rem;color:var(--muted);">
                Saved securely for test review (${escapeHtml(receipt.testInbox || "test-desk")}). Our Newnan team confirms Mon–Thu requests at 770-555-0136.
              </p>
              <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:4px;">
                <button class="btn btn--champagne btn--sm" type="button" data-copy-summary>Copy Receipt</button>
                <a class="btn btn--ghost btn--sm" href="tel:7705550136">Call 770-555-0136</a>
              </div>
            `;
          } else {
            const mailHref = `mailto:hello@cedargrove.example.invalid?subject=${encodeURIComponent(
              `Appointment Request — ${payload.visitType}`
            )}&body=${encodeURIComponent(summaryText)}`;
            confirmBox.innerHTML = `
              <strong>Visit summary prepared for ${escapeHtml(payload.fullName)}</strong>
              <p style="margin:0;font-size:0.9rem;">${escapeHtml(payload.visitType)} &middot; ${escapeHtml(payload.preferredDay)}</p>
              <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:4px;">
                <a class="btn btn--primary btn--sm" href="${mailHref}">Email Front Desk</a>
                <button class="btn btn--champagne btn--sm" type="button" data-copy-summary>Copy Summary</button>
                <a class="btn btn--ghost btn--sm" href="tel:7705550136">Call 770-555-0136</a>
              </div>
            `;
          }

          const copyBtn = confirmBox.querySelector("[data-copy-summary]");
          if (copyBtn && navigator.clipboard) {
            copyBtn.addEventListener("click", () => {
              navigator.clipboard.writeText(summaryText).then(() => {
                copyBtn.textContent = "Copied!";
              });
            });
          }
          confirmBox.classList.add("is-visible");
        }
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initScrollAndMotion();
    initCurtainNavigation();
    initDrawersAndModals();
    initKidsInteractive();
    initBeforeAfterGallery();
    initCareExplorer();
    initMembershipCalculator();
    initInsuranceSearch();
    initFaqAccordion();
    initBookingForms();
  });
})();
