/* ==========================================================================
   Cedar Grove Family Dentistry — Grounded Bilingual Voice & Chat Concierge
   EN + 한국어 | Web Speech Recognition (optional) + Grounded Office Knowledge
   ========================================================================== */

(() => {
  const KNOWLEDGE = {
    en: {
      greeting:
        "Hello! I'm the Cedar Grove Virtual Concierge. Ask about hours, insurance (PPO, Medicare Advantage, VA), kids' comfort, $49 implant consults, or Korean-speaking care — or tap the mic to ask by voice.",
      fallback:
        "For specific clinical questions, call our Newnan desk at 770-555-0136 (Mon–Thu) or tap Request Visit below. You can also ask me about hours, insurance, kids' comfort, memberships, or pricing!",
      rules: [
        {
          test: /hour|open|close|when|time|monday|tuesday|wednesday|thursday|friday|weekend|holiday|dec/i,
          reply:
            "We're open Monday 9:00 AM – 6:00 PM (late hours), Tuesday & Wednesday 8:00 AM – 5:00 PM, and Thursday 7:00 AM – 3:00 PM (early morning). Closed Friday–Sunday. Note: seasonal closure Dec 24 – Jan 4."
        },
        {
          test: /insur|medicare|va|vaccn|veteran|aetna|cigna|anthem|bcbs|delta|metlife|uhc|guardian|humana|financing|carecredit|cherry|sunbit/i,
          reply:
            "We file most PPO & indemnity plans (Aetna, Anthem BCBS, Cigna, Delta/DenteMax, MetLife, UHC, Guardian, Humana & more), many Medicare Advantage plans, and the VA Community Care Network (VACCN). We also accept CareCredit, Cherry, and Sunbit."
        },
        {
          test: /member|uninsured|no insurance|oak hill smiles|299|399|plan|discount/i,
          reply:
            "Our Cedar Grove Smiles annual membership has zero waiting periods: $399/yr for Adults (18+) and $299/yr for Children (<17) or Periodontal care — covering 2 cleanings, exams, X-rays, fluoride, 15% off restorative, and $500 off implants or clear aligners."
        },
        {
          test: /kid|child|pediatric|nervous|anxiety|fear|scared|sedation|nitrous|laughing/i,
          reply:
            "Kids love our cozy sage living-room nook with pink children's chairs, and parents stay right beside them. We use gentle Tell-Show-Do steps and offer nitrous oxide & oral conscious sedation for nervous children and adults."
        },
        {
          test: /implant|49|3d|cbct|glo|449|whiten|aligner|suresmile|orthofx|brace/i,
          reply:
            "We offer a $49 3D CBCT Implant Consultation (exam + 3D scan), $449 one-visit GLO Teeth Whitening, and putty-free 3D intraoral scanning for SureSmile & OrthoFX clear aligners."
        },
        {
          test: /korea|korean|한국|한인|jin|doctor|dr\.|where|address|park|location|newnan/i,
          reply:
            "Dr. Adrian Park, DMD is fluent in English and Korean (한국어 진료 및 신규 환자 양식 제공). Our office is at 120 Demo Lane, Newnan, GA 30265 near Hwy 34 and SummerGrove with easy front-door parking."
        },
        {
          test: /book|appoint|emergency|pain|toothache|schedul/i,
          reply:
            "You can submit a live visit request right on this page without any portal login, or call 770-555-0136 for same-week emergency toothache relief.",
          cta: true
        }
      ]
    },
    ko: {
      greeting:
        "안녕하세요! 뉴난 오크힐 패밀리 치과 안내 도우미입니다. 진료 시간, 한국어 신규 환자 양식, 보험(PPO · 메디케어 어드밴티지 · VA), 임플란트 $49 상담 또는 예약 문의를 도와드립니다.",
      fallback:
        "자세한 상담은 770-555-0136로 전화 주시거나 아래 '방문 예약 요청' 버튼을 눌러주세요. 진료 시간, 위치, 보험, 어린이 진료도 물어보실 수 있습니다.",
      rules: [
        {
          test: /시간|언제|요일|월|화|수|목|금|휴무|hour|open/i,
          reply:
            "진료 시간은 월요일 9:00 AM – 6:00 PM, 화·수요일 8:00 AM – 5:00 PM, 목요일 7:00 AM – 3:00 PM입니다 (금–일 휴무). 12월 24일–1월 4일 연말 휴진 안내도 확인해 주세요."
        },
        {
          test: /보험|메디케어|va|할인|멤버십|회원|가격|비용|49|449|299|399/i,
          reply:
            "대부분의 PPO 보험, 다수의 Medicare Advantage 플랜, 재향군인회 VA Community Care(VACCN)를 지원합니다. 보험이 없으신 분은 연 $299(소아/잇몸)–$399(성인) Cedar Grove Smiles 멤버십을 이용하실 수 있습니다."
        },
        {
          test: /아이|어린이|무서|마취|웃음가스|sedation|kid/i,
          reply:
            "아이들을 위한 아늑한 대기 공간과 부모님 동반 진료, 친절한 설명(Tell-Show-Do), 웃음가스(아산화질소) 및 수면 진정 요법으로 편안하게 진료합니다."
        },
        {
          test: /위치|주소|주차|어디|닥터|원장|한국|양식|폼/i,
          reply:
            "Dr. Adrian Park (김박 원장님)이 한국어와 영어로 직접 상담해 드립니다. 주소는 120 Demo Lane, Newnan, GA 30265(Hwy 34 · SummerGrove 인근)이며 건물 앞 편리한 주차장이 있습니다."
        },
        {
          test: /예약|통증|응급|아파|book|appoint/i,
          reply:
            "별도 로그인 없이 바로 한국어 예약 요청을 남기시거나 770-555-0136로 연락하시면 빠르게 안내해 드립니다.",
          cta: true
        }
      ]
    }
  };

  function initConcierge() {
    const fab = document.getElementById("concierge-fab");
    const panel = document.getElementById("concierge-panel");
    const closeBtn = document.getElementById("concierge-close");
    const log = document.getElementById("concierge-log");
    const form = document.getElementById("concierge-form");
    const input = document.getElementById("concierge-input");
    const micBtn = document.getElementById("concierge-mic");
    const voiceToggle = document.getElementById("concierge-speak");
    const langBtns = document.querySelectorAll("[data-concierge-lang]");
    const quickChips = document.querySelectorAll("[data-concierge-q]");
    const footer = document.querySelector(".site-footer");

    if (!fab || !panel || !log) return;

    let lang = "en";
    let speakEnabled = false;
    let recognition = null;

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec && micBtn) {
      micBtn.disabled = true;
      micBtn.title = "Voice microphone requires a browser supporting Web Speech API";
    }

    function updateFabVisibility() {
      const footerVisible = footer
        ? footer.getBoundingClientRect().top < window.innerHeight - 16
        : false;
      fab.classList.toggle("is-hidden", window.scrollY <= 380 || footerVisible);
    }
    window.addEventListener("scroll", updateFabVisibility, { passive: true });
    updateFabVisibility();

    function appendMsg(role, text, showCta = false) {
      const bubble = document.createElement("div");
      bubble.className = `concierge-msg concierge-msg--${role}`;
      const p = document.createElement("p");
      p.textContent = text;
      bubble.appendChild(p);

      if (showCta) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn btn--champagne btn--sm";
        btn.textContent = lang === "ko" ? "방문 예약 열기" : "Open Visit Request";
        btn.addEventListener("click", () => {
          panel.classList.remove("is-open");
          fab.setAttribute("aria-expanded", "false");
          if (window.openBookingDrawer) {
            window.openBookingDrawer("", lang === "ko" ? "Korean (한국어)" : "English");
          }
        });
        bubble.appendChild(btn);
      }

      log.appendChild(bubble);
      log.scrollTop = log.scrollHeight;

      if (role === "bot" && speakEnabled && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = lang === "ko" ? "ko-KR" : "en-US";
        window.speechSynthesis.speak(utter);
      }
    }

    function answer(rawQuery) {
      const q = (rawQuery || "").trim();
      if (!q) return;
      appendMsg("user", q);

      const useKo = lang === "ko" || /[가-힣]/.test(q);
      const bank = KNOWLEDGE[useKo ? "ko" : "en"];
      const hit = bank.rules.find((r) => r.test.test(q));
      if (hit) {
        appendMsg("bot", hit.reply, Boolean(hit.cta));
      } else {
        appendMsg("bot", bank.fallback, true);
      }
    }

    function togglePanel(open) {
      const next = typeof open === "boolean" ? open : !panel.classList.contains("is-open");
      panel.classList.toggle("is-open", next);
      fab.setAttribute("aria-expanded", String(next));
      if (next && !log.children.length) {
        appendMsg("bot", KNOWLEDGE[lang].greeting);
      }
      if (next && input) {
        setTimeout(() => input.focus(), 60);
      }
    }

    fab.addEventListener("click", () => togglePanel());
    document.querySelectorAll("[data-open-concierge]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        togglePanel(true);
      });
    });

    if (closeBtn) closeBtn.addEventListener("click", () => togglePanel(false));

    langBtns.forEach((b) => {
      b.addEventListener("click", () => {
        lang = b.getAttribute("data-concierge-lang") === "ko" ? "ko" : "en";
        langBtns.forEach((btn) =>
          btn.classList.toggle("is-active", btn.getAttribute("data-concierge-lang") === lang)
        );
        appendMsg("bot", KNOWLEDGE[lang].greeting);
      });
    });

    quickChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        answer(chip.getAttribute("data-concierge-q"));
      });
    });

    if (voiceToggle) {
      voiceToggle.addEventListener("click", () => {
        speakEnabled = !speakEnabled;
        voiceToggle.setAttribute("aria-pressed", String(speakEnabled));
        voiceToggle.textContent = speakEnabled ? "Voice On" : "Voice Off";
        if (!speakEnabled && "speechSynthesis" in window) {
          window.speechSynthesis.cancel();
        }
      });
    }

    if (micBtn && SpeechRec) {
      micBtn.addEventListener("click", () => {
        if (recognition) {
          recognition.stop();
          return;
        }
        recognition = new SpeechRec();
        recognition.lang = lang === "ko" ? "ko-KR" : "en-US";
        recognition.interimResults = false;
        micBtn.classList.add("is-listening");
        recognition.onresult = (e) => {
          const transcript = e.results?.[0]?.[0]?.transcript || "";
          if (transcript) answer(transcript);
        };
        recognition.onerror = () => {
          micBtn.classList.remove("is-listening");
          recognition = null;
        };
        recognition.onend = () => {
          micBtn.classList.remove("is-listening");
          recognition = null;
        };
        recognition.start();
      });
    }

    if (form && input) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const val = input.value;
        input.value = "";
        answer(val);
      });
    }
  }

  document.addEventListener("DOMContentLoaded", initConcierge);
})();
