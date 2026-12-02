/* Cedar Grove Family Dentistry · V3 concept concierge
   Fixed, on-device topic matching. No microphone, network, storage, or raw-text echo. */
(() => {
  "use strict";

  const PHONE = "tel:+17705550136";
  const FORMS = "https://cedargrove.example.invalid/";

  // Match both languages regardless of the interface setting. Safety always wins.
  // These patterns recognize topics; this guide cannot evaluate symptoms.
  const TOPICS = [
    ["life", /\b(?:911|life[ -]?threatening|(?:can(?:not|['’]t)|unable to|hard to)\s+(?:breathe|swallow)|(?:difficulty|trouble|problems?)\s+(?:with\s+)?(?:breathing|swallowing)|(?:breathing|swallowing)\s+(?:difficulty|problems?)|chok(?:ing|e)|shortness\s+of\s+breath|out\s+of\s+breath|breathless(?:ness)?|(?:not|stopped)\s+breathing|(?:can(?:not|['’]t)|unable to)\s+catch\s+(?:my|your|their)\s+breath|blocked\s+airway|airway\s+(?:blocked|obstructed)|(?:uncontrolled|uncontrollable|severe)\s+bleeding|(?:can(?:not|['’]t)|unable to)\s+stop\s+(?:the\s+)?bleeding|bleeding\s+(?:won['’]t|will not|doesn['’]t|does not)\s+stop|(?:severe|major|serious)\s+(?:facial|face|head|jaw)\s+(?:trauma|injury)|throat\s+(?:(?:is|feels?)\s+)?(?:swelling|swollen)|swollen\s+throat)\b|(?:숨|호흡).{0,14}(?:쉴\s*수가?\s*없|쉬지\s*못|안\s*쉬어|쉬기.{0,5}(?:힘들|어렵|어려|곤란)|곤란|어렵|어려|힘들|못\s*쉬)|숨이\s*막|(?:숨|호흡).{0,8}(?:가빠|가쁘|가쁜|차요|차고|차서|찬다|찹니다)|목(?:구멍|이|이랑)?\s*(?:붓|부[었어]|부풀)|삼키.{0,10}(?:힘들|어렵|어려|곤란|못)|삼킬\s*수가?\s*없|(?:기도|목구멍).{0,8}막|(?:출혈|피).{0,12}(?:멈추지|안\s*멈|멈출\s*수가?\s*없|안\s*멎|멎지|멎질)|(?:심한|심각한).{0,10}(?:안면|얼굴).{0,10}(?:외상|부상)|(?:안면|얼굴).{0,10}(?:심한|심각한).{0,10}(?:외상|부상)/iu],
    ["urgent", /\b(?:emergenc\w*|urgent|tooth\s*ache|tooth\s*pain|dental\s*pain|jaw\s*pain|gum\s*pain|sore\s+(?:tooth|teeth|gum)|(?:tooth|teeth|gum|jaw|mouth|face)\s+(?:hurts?|aches?|swelling|swollen|pain)|(?:swollen|swelling|painful|bleeding)\s+(?:tooth|teeth|gum|gums|jaw|face|mouth)|abscess|infection|bleeding|(?:broken|cracked|chipped|loose|knocked[ -]out)\s+(?:tooth|teeth|crown|filling)|tooth\s+(?:broke|broken|cracked|fell out)|lost\s+(?:a\s+)?(?:tooth|crown|filling)|severe\s+pain)\b|응급|긴급|치통|치아\s*통증|잇몸\s*통증|이(?:빨(?:이|을)?|가|를)\s*(?:아프|아파|깨졌|빠졌|부러졌|흔들)|(?:치아|잇몸|턱|얼굴).{0,8}(?:붓|부[었어]|아프|아파|아픈|통증|깨졌|빠졌|부러졌|흔들)|부기|붓기|출혈|피가\s*(?:나|나요)|염증|감염|고름|심한\s*통증/iu],
    ["forms", /\b(?:forms?|paperwork|intake|registration|medical\s+history|new\s+patient\s+documents?|pdf)\b|신규\s*환자\s*(?:양식|서류)|환자\s*(?:양식|서류)|등록\s*(?:양식|서류)|양식|서류|문진표/iu],
    ["booking", /\b(?:book(?:ing)?|appoint(?:ment|ments)?|schedule(?:d|r)?|reschedule|cancel(?:lation)?)\b|예약|방문\s*신청/iu],
    ["membership", /\b(?:member(?:ship|ships)?|uninsured|no\s+insurance|without\s+insurance|oak\s+hill\s+smiles|299|399)\b|멤버십|회원제|회원권|무보험|보험이\s*없|보험\s*없이/iu],
    ["implant", /\b(?:implant(?:s)?|49|cbct)\b|임플란트|인공\s*치아/iu],
    ["whitening", /\b(?:whiten(?:ing)?|glo|449|bleach(?:ing)?)\b|미백|치아\s*미백/iu],
    ["aligners", /\b(?:aligner(?:s)?|clear\s+braces|braces|orthodont\w*|orthofx|suresmile|invisalign)\b|투명\s*교정|치아\s*교정|교정\s*장치|교정/iu],
    ["payment", /\b(?:finance|financing|payment(?:s)?|installments?|carecredit|cherry|sunbit|monthly\s+payments?|credit\s+card|costs?|pricing|price|charges?|afford\w*)\b|결제|납부|할부|분할|비용|가격|진료비|치료비/iu],
    ["insurance", /\b(?:insur\w*|coverage|medicare|ppo|va|vaccn|veteran(?:s)?|medicaid|aetna|cigna|anthem|bcbs|delta|metlife|uhc|guardian|humana)\b|보험|메디케어|메디케이드|재향군인/iu],
    ["kids", /\b(?:kids?|child(?:ren|hood)?|pediatric\w*|toddler(?:s)?|baby|babies|first\s+visit|nervous|anxiety|scared|fear|sedation|nitrous)\b|아이|어린이|소아|유아|아기|첫\s*방문|무서|불안|진정\s*요법|진정|웃음\s*가스/iu],
    ["language", /\b(?:korea(?:n)?|hangul|park|language(?:s)?|bilingual|translator|interpreter)\b|한국어|한국말|한인|한국|통역/iu],
    ["location", /\b(?:address|location|parking|directions|where|newnan|map|located)\b|주소|위치|주차|찾아가|오시는\s*길|어디/iu],
    ["hours", /\b(?:hours?|open(?:ing)?|close(?:d|s)?|business\s+hours|office\s+hours|monday|tuesday|wednesday|thursday|friday|saturday|sunday|weekend|holiday|when)\b|진료\s*시간|영업\s*시간|몇\s*시|언제|요일|휴무|휴진|공휴일|주말|시간/iu],
  ];

  const COPY = {
    en: {
      title: "Cedar Grove Visit Guide",
      launcher: "Ask Cedar Grove · EN / 한국어",
      close: "Close visit guide",
      label: "Choose a topic or type a brief question",
      placeholder: "Ask hours, insurance, Korean care…",
      ask: "Ask",
      voiceOn: "Read aloud: on",
      voiceOff: "Read aloud: off",
      voiceUnavailable: "Read aloud unavailable",
      voiceHelp: "Read replies aloud using an available on-device voice.",
      voiceMissing: "No matching on-device voice is available. You can still read all answers.",
      booking: "Try the appointment preview",
      call: "Call the dental office",
      forms: "Official patient forms",
      greeting: "Welcome to the Cedar Grove Family Dentistry concept website! This guide answers common questions using preset information. It does not send your question. Please do not enter personal or health information.",
      replies: {
        life: "If you are having trouble breathing or swallowing, bleeding that will not stop, or a serious facial injury, call 911 or go to the nearest emergency department immediately.",
        urgent: "For severe tooth pain, swelling, a dental injury, or other urgent dental concerns, call Cedar Grove at 770-555-0136 during office hours. Availability varies. If the office is closed, seek urgent dental care. This website preview cannot assess symptoms or arrange emergency care.",
        forms: "Visit Cedar Grove's official patient forms page for English and Korean new-patient forms. Some additional documents may be in English. Ask the office if you need language assistance.",
        booking: "Explore the appointment request preview below. It uses sample information only and does not create a real appointment. To schedule actual care, call the office at 770-555-0136.",
        membership: "Cedar Grove Smiles is an in-house membership, not insurance. Listed annual prices are $399 for adults ages 18 and older, $299 for children under 17, and $299 for periodontal care. Ask the office about eligibility, included services, current prices, and the age-17 category before enrolling.",
        implant: "The advertised $49 initial implant consultation includes an examination and X-rays. Additional imaging or treatment may cost extra. The dentist will discuss whether implants are right for you and explain the options and estimated costs.",
        whitening: "Cedar Grove advertises a $449 GLO whitening offer. An exam and discussion with the dental team can help determine whether professional whitening is appropriate for you. Confirm current pricing and offer terms with the office.",
        aligners: "The practice offers OrthoFX clear aligners. Digital impressions may help the dental team evaluate your smile and plan treatment. Ask at a consultation about suitability, treatment options, timing and costs.",
        payment: "Cedar Grove can discuss payment options and third-party financing. Eligibility, cost, rates, and terms vary by provider. Ask the office for a current estimate and complete financing terms before agreeing to treatment.",
        insurance: "Cedar Grove works with PPO and selected Medicare Advantage plans and can also discuss care through the VA Community Care Network. Acceptance does not guarantee benefits or coverage. Original Medicare differs from Medicare Advantage. Call with your exact plan details to confirm eligibility and any expected out-of-pocket costs.",
        kids: "Cedar Grove welcomes children and families. The team aims to make visits comfortable by explaining care in age-appropriate terms and helping children build confidence as they go. Discuss your child's needs, questions, and comfort options directly with the dental team.",
        language: "Dr. Adrian Park can explain dental care and treatment options in Korean. Please request Korean-language support when scheduling; availability may vary. The official new-patient forms page also includes Korean-language materials.",
        location: "Cedar Grove Family Dentistry is at 120 Demo Lane, Newnan, GA 30265. Call 770-555-0136 if you have questions about directions or accessibility.",
        hours: "Monday 9 AM–6 PM; Tuesday and Wednesday 8 AM–5 PM; Thursday 7 AM–3 PM. The office is closed Friday through Sunday. Please confirm holiday hours with the dental office.",
        fallback: "This concept guide can answer common questions about visits, hours, services, payment, insurance and Korean-language support. For a personalized answer or to schedule actual care, please call the office.",
      },
      chips: [
        ["insurance", "Insurance & benefits", "Do you take Medicare Advantage & VA?"],
        ["kids", "Children’s visits", "How do you help nervous kids?"],
        ["implant", "$49 implant consult", "Tell me about the $49 Implant Consult"],
        ["language", "한국어 안내", "한국어 진료 안내"],
        ["hours", "Office hours", "Office hours"],
        ["booking", "Appointment preview", "Appointment preview"],
      ],
    },
    ko: {
      title: "Cedar Grove 진료 안내",
      launcher: "Cedar Grove 진료 안내 · 한국어 / EN",
      close: "진료 안내 닫기",
      label: "주제를 선택하시거나 간단한 질문을 입력해 주세요",
      placeholder: "진료 시간, 보험, 한국어 상담…",
      ask: "질문",
      voiceOn: "읽어주기: 켜짐",
      voiceOff: "읽어주기: 꺼짐",
      voiceUnavailable: "읽어주기 사용 불가",
      voiceHelp: "기기에서 지원하는 음성으로 안내 내용을 읽어 드립니다.",
      voiceMissing: "기기에서 해당 언어의 음성을 지원하지 않습니다. 문자 안내는 계속 이용하실 수 있습니다.",
      booking: "예약 예시 체험하기",
      call: "치과에 전화하기",
      forms: "공식 환자 양식",
      greeting: "안녕하세요! Cedar Grove Family Dentistry 웹사이트 미리보기 안내 도우미입니다. 자주 묻는 질문에 미리 준비된 정보로 답변해 드리며, 입력하신 질문은 전송되지 않습니다. 개인 정보나 의료 정보는 입력하지 마세요.",
      replies: {
        life: "숨쉬기 어렵거나 삼키기 힘든 경우, 멈추지 않는 출혈 또는 심한 얼굴 외상 등 위급한 증상이 있으면 즉시 911에 전화하거나 가까운 응급실로 가세요.",
        urgent: "심한 치통, 부기, 치아 손상 등으로 긴급 진료가 필요하시다면 진료 시간에 770-555-0136로 전화해 주세요. 진료 가능 시간은 예약 상황에 따라 달라집니다. 휴진 중에는 긴급 치과 진료를 받으세요. 이 웹사이트 미리보기에서는 증상을 판단하거나 응급 진료를 예약할 수 없습니다.",
        forms: "공식 환자 양식 페이지에서 영어 및 한국어 신규 환자 양식을 확인하실 수 있습니다. 일부 추가 서류는 영어로 제공될 수 있으니 언어 지원이 필요하시면 치과에 문의해 주세요.",
        booking: "아래에서 예약 예시를 체험해 보실 수 있습니다. 예시 정보만 사용되며 실제 예약이 접수되지 않습니다. 실제 진료 예약은 770-555-0136로 전화해 주세요.",
        membership: "Cedar Grove Smiles는 치과 자체 멤버십으로, 보험 상품이 아닙니다. 안내된 연회비는 만 18세 이상 성인 $399, 만 17세 미만 어린이 $299, 치주 관리 대상자 $299입니다. 가입 전 자격 요건, 포함된 진료 항목, 현재 요금 및 만 17세의 가입 기준을 치과에 확인해 주세요.",
        implant: "안내된 $49 임플란트 초기 상담에는 구강 검진과 엑스레이 촬영이 포함됩니다. 추가 영상 검사나 치료에는 별도 비용이 발생할 수 있습니다. 치과의사가 임플란트 적합 여부, 치료 선택지 및 예상 비용을 설명해 드립니다.",
        whitening: "Cedar Grove은 $449 GLO 치아 미백 프로그램을 안내하고 있습니다. 구강 검진과 상담을 통해 전문가 미백이 적합한지 확인하실 수 있습니다. 현재 가격과 적용 조건은 치과에 문의해 주세요.",
        aligners: "Cedar Grove에서는 OrthoFX 투명 교정 장치를 제공합니다. 디지털 구강 스캔은 치아 상태를 평가하고 치료를 계획하는 데 도움이 될 수 있습니다. 상담 시 교정 적합 여부, 치료 선택지, 예상 기간과 비용을 확인해 주세요.",
        payment: "결제 방법 및 외부 금융사의 할부·금융 서비스를 안내해 드릴 수 있습니다. 이용 자격, 비용, 이자율 및 조건은 금융사에 따라 다릅니다. 치료에 동의하시기 전에 예상 비용과 금융 서비스의 상세 조건을 치과에 확인해 주세요.",
        insurance: "Cedar Grove은 PPO 보험과 일부 Medicare Advantage 플랜을 취급하며, 재향군인을 위한 VA Community Care Network를 통한 진료도 안내해 드립니다. 보험을 취급한다고 해서 보장이 확정되는 것은 아닙니다. Original Medicare는 Medicare Advantage와 다릅니다. 정확한 보험 플랜명으로 보장 여부와 예상 본인 부담금을 치과에 확인해 주세요.",
        kids: "Cedar Grove은 어린이와 온 가족의 방문을 환영합니다. 아이의 눈높이에 맞춰 진료 과정을 설명하고 치과에 점차 익숙해질 수 있도록 돕고자 합니다. 아이에게 필요한 진료, 궁금한 점, 긴장 완화 방법은 치과 의료진과 직접 상담해 주세요.",
        language: "Adrian Park 원장님은 진료 과정과 치료 선택지를 한국어로 설명해 드릴 수 있습니다. 예약하실 때 한국어 상담을 원하신다고 말씀해 주세요. 상담 가능 시간은 예약 상황에 따라 달라질 수 있습니다. 공식 신규 환자 양식 페이지에서도 한국어 자료를 확인하실 수 있습니다.",
        location: "Cedar Grove Family Dentistry의 주소는 120 Demo Lane, Newnan, GA 30265입니다. 오시는 길이나 시설 이용에 관한 문의는 770-555-0136로 전화해 주세요.",
        hours: "월요일 오전 9시~오후 6시, 화·수요일 오전 8시~오후 5시, 목요일 오전 7시~오후 3시입니다. 금~일요일은 휴무입니다. 공휴일 진료 시간은 치과에 확인해 주세요.",
        fallback: "이 미리보기 안내 도우미는 방문, 진료 시간, 치료, 결제, 보험 및 한국어 상담에 관한 자주 묻는 질문을 안내해 드립니다. 개별 상담이나 실제 진료 예약은 치과로 전화해 주세요.",
      },
      chips: [
        ["insurance", "보험 및 보장 안내", "Do you take Medicare Advantage & VA?"],
        ["kids", "어린이 진료", "How do you help nervous kids?"],
        ["implant", "$49 임플란트 상담", "Tell me about the $49 Implant Consult"],
        ["language", "한국어 상담 안내", "한국어 진료 안내"],
        ["hours", "진료 시간", "Office hours"],
        ["booking", "예약 예시", "Appointment preview"],
      ],
    },
  };

  const hasHangul = (value) => /[\u1100-\u11ff\u3130-\u318f\uac00-\ud7af]/u.test(value);
  const normalizeQuery = (value) => String(value || "").slice(0, 500).normalize("NFKC").trim();
  const classifyIntent = (value) => {
    const query = normalizeQuery(value);
    if (!query) return "empty";
    return (TOPICS.find(([, test]) => test.test(query)) || ["fallback"])[0];
  };
  const responseFor = (value, preferred = "en") => {
    const query = normalizeQuery(value);
    const language = hasHangul(query) || preferred === "ko" ? "ko" : "en";
    const intent = classifyIntent(query);
    return { language, intent, message: COPY[language].replies[intent] || "" };
  };

  // Pure topic classifier available to the local Node regression tests only.
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { classifyIntent, responseFor, COPY };
  }
  if (typeof document === "undefined") return;

  function initConcierge() {
    const fab = document.getElementById("concierge-fab");
    const panel = document.getElementById("concierge-panel");
    const closeBtn = document.getElementById("concierge-close");
    const log = document.getElementById("concierge-log");
    const form = document.getElementById("concierge-form");
    const input = document.getElementById("concierge-input");
    const micBtn = document.getElementById("concierge-mic");
    const voiceToggle = document.getElementById("concierge-speak");
    const langBtns = Array.from(document.querySelectorAll("[data-concierge-lang]"));
    if (!fab || !panel || !log || !form || !input || !closeBtn) return;
    if (panel.dataset.conciergeReady === "true") return;
    panel.dataset.conciergeReady = "true";
    const label = form.querySelector('label[for="concierge-input"]');
    const submit = form.querySelector('[type="submit"]');
    const title = panel.querySelector(".concierge-head strong");
    const externalOpeners = Array.from(document.querySelectorAll("[data-open-concierge]"));
    let lang = "en";
    let isOpen = false;
    let returnFocus = fab;
    let speakEnabled = false;
    const synthesizer = "speechSynthesis" in window ? window.speechSynthesis : null;

    // Remove the obsolete microphone control, and never initialize recognition.
    micBtn?.remove();
    input.removeAttribute("name");
    input.setAttribute("autocomplete", "off");
    input.setAttribute("autocapitalize", "off");
    input.setAttribute("spellcheck", "false");
    input.maxLength = 240;
    const footerEl = document.querySelector(".footer");
    function updateFabForFooter() {
      const overlap = !isOpen && footerEl && footerEl.getBoundingClientRect().top < window.innerHeight - 8;
      fab.classList.toggle("is-hidden", Boolean(overlap));
    }
    if (footerEl) {
      window.addEventListener("scroll", updateFabForFooter, { passive: true });
      window.addEventListener("resize", updateFabForFooter, { passive: true });
      updateFabForFooter();
    } else {
      fab.classList.remove("is-hidden");
    }
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "false");
    panel.setAttribute("aria-hidden", "true");
    panel.inert = true;
    log.setAttribute("role", "log");
    log.setAttribute("aria-live", "polite");
    log.setAttribute("aria-relevant", "additions");
    externalOpeners.forEach((button) => {
      button.setAttribute("aria-controls", panel.id);
      button.setAttribute("aria-expanded", "false");
    });

    let chips = panel.querySelector(".concierge-chips");
    if (!chips) {
      chips = document.createElement("div");
      chips.className = "concierge-chips";
      form.before(chips);
    }

    function localVoice(language) {
      if (!synthesizer || typeof window.SpeechSynthesisUtterance !== "function") return null;
      try {
        return synthesizer.getVoices().find((voice) => voice.localService === true && voice.lang.toLowerCase().startsWith(language)) || null;
      } catch (_) {
        return null;
      }
    }

    function updateVoiceToggle() {
      if (!voiceToggle) return;
      const copy = COPY[lang];
      const voice = localVoice(lang);
      if (!voice && speakEnabled) {
        speakEnabled = false;
        synthesizer?.cancel();
      }
      voiceToggle.disabled = !voice;
      voiceToggle.setAttribute("aria-pressed", String(speakEnabled));
      voiceToggle.textContent = voice ? (speakEnabled ? copy.voiceOn : copy.voiceOff) : copy.voiceUnavailable;
      voiceToggle.title = voice ? copy.voiceHelp : copy.voiceMissing;
    }

    function renderChips() {
      const fragment = document.createDocumentFragment();
      COPY[lang].chips.forEach(([intent, text, query]) => {
        const button = document.createElement("button");
        button.className = "concierge-chip";
        button.type = "button";
        button.dataset.conciergeIntent = intent;
        button.dataset.conciergeQ = query;
        button.textContent = text;
        button.lang = intent === "language" ? "ko" : lang;
        button.addEventListener("click", () => {
          // The dedicated Korean chip is also a convenient language switch.
          const targetLang = intent === "language" ? "ko" : lang;
          if (targetLang !== lang) setLanguage(targetLang);
          appendReply(intent, targetLang);
          // Keep keyboard focus on the selected chip without opening a mobile keyboard.
          chips.querySelector('[data-concierge-intent="' + intent + '"]')?.focus({ preventScroll: true });
        });
        fragment.appendChild(button);
      });
      chips.replaceChildren(fragment);
    }

    function setLanguage(language, greet = false) {
      lang = language === "ko" ? "ko" : "en";
      const copy = COPY[lang];
      panel.lang = lang;
      panel.setAttribute("aria-label", copy.title);
      if (title) title.textContent = copy.title;
      fab.textContent = copy.launcher;
      fab.lang = lang;
      closeBtn.setAttribute("aria-label", copy.close);
      if (label) label.textContent = copy.label;
      input.placeholder = copy.placeholder;
      input.lang = lang;
      if (submit) submit.textContent = copy.ask;
      langBtns.forEach((button) => {
        const buttonLang = button.dataset.conciergeLang === "ko" ? "ko" : "en";
        button.lang = buttonLang;
        button.classList.toggle("is-active", buttonLang === lang);
        button.setAttribute("aria-pressed", String(buttonLang === lang));
      });
      renderChips();
      updateVoiceToggle();
      if (greet) appendReply("greeting", lang, false);
    }

    function visibleFocusTarget(element) {
      if (!(element instanceof HTMLElement) || !element.isConnected || element.closest("[inert], [hidden], [aria-hidden='true']")) return false;
      if (!element.getClientRects().length) return false;
      return getComputedStyle(element).visibility !== "hidden" && !element.matches(":disabled");
    }

    function focusTarget(...candidates) {
      return candidates.find(visibleFocusTarget) || null;
    }

    function togglePanel(open, opener, restore = true) {
      if (open === isOpen) {
        if (open && !panel.contains(document.activeElement)) closeBtn.focus({ preventScroll: true });
        return;
      }
      isOpen = open;
      if (open) {
        returnFocus = focusTarget(opener, document.activeElement, document.querySelector("[data-mobile-open]"), fab) || fab;
        panel.inert = false;
        panel.setAttribute("aria-hidden", "false");
        panel.classList.add("is-open");
      } else {
        synthesizer?.cancel();
        input.value = "";
        panel.classList.remove("is-open");
        panel.setAttribute("aria-hidden", "true");
        panel.inert = true;
      }
      fab.setAttribute("aria-expanded", String(open));
      if (!open) updateFabForFooter();
      else fab.classList.remove("is-hidden");
      externalOpeners.forEach((button) => button.setAttribute("aria-expanded", String(open)));
      if (open) {
        if (!log.children.length) appendReply("greeting", lang, false);
        // Focus a control rather than opening the software keyboard on sight.
        closeBtn.focus({ preventScroll: true });
      } else if (restore) {
        focusTarget(returnFocus, document.querySelector("[data-mobile-open]"), fab)?.focus({ preventScroll: true });
      }
    }

    function addLink(bubble, text, url) {
      const link = document.createElement("a");
      link.className = "pill-btn";
      link.textContent = text;
      link.href = url;
      bubble.appendChild(link);
    }

    function addBookingAction(bubble, language) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "pill-btn";
      button.textContent = COPY[language].booking;
      button.addEventListener("click", () => {
        const bookingOpener = focusTarget(returnFocus, fab);
        togglePanel(false, null, false);
        if (typeof window.openBookingModal === "function") {
          window.openBookingModal("", language === "ko" ? "Korean (한국어)" : "English", bookingOpener);
        } else {
          window.location.href = language === "ko" ? "book.html?lang=ko#booking-demo" : "book.html#booking-demo";
        }
      });
      bubble.appendChild(button);
    }

    function appendReply(intent, language, allowVoice = true) {
      const copy = COPY[language];
      const message = intent === "greeting" ? copy.greeting : copy.replies[intent];
      if (!message) return;
      const bubble = document.createElement("div");
      bubble.className = "concierge-msg concierge-msg--bot";
      bubble.lang = language;
      const paragraph = document.createElement("p");
      paragraph.textContent = message;
      bubble.appendChild(paragraph);
      if (["urgent", "fallback", "hours", "location", "insurance", "payment", "membership", "whitening"].includes(intent)) {
        addLink(bubble, copy.call, PHONE);
      } else if (intent === "forms" || intent === "language") {
        addLink(bubble, copy.forms, FORMS);
      } else if (["booking", "kids", "implant", "aligners"].includes(intent)) {
        addBookingAction(bubble, language);
      }
      // Keep recent replies available but bounded. No user text is displayed.
      if (log.children.length >= 24) log.firstElementChild?.remove();
      log.appendChild(bubble);
      log.scrollTop = log.scrollHeight;
      if (allowVoice && speakEnabled) {
        const voice = localVoice(language);
        if (voice) {
          try {
            synthesizer.cancel();
            const utterance = new window.SpeechSynthesisUtterance(message);
            utterance.voice = voice;
            utterance.lang = language === "ko" ? "ko-KR" : "en-US";
            synthesizer.speak(utterance);
          } catch (_) {
            speakEnabled = false;
            updateVoiceToggle();
          }
        }
      }
    }

    fab.addEventListener("click", () => togglePanel(!isOpen, fab));
    externalOpeners.forEach((button) => button.addEventListener("click", (event) => {
      event.preventDefault();
      togglePanel(true, button);
    }));
    closeBtn.addEventListener("click", () => togglePanel(false));
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && isOpen && (panel.contains(event.target) || event.target === fab)) {
        event.preventDefault();
        togglePanel(false);
      }
    });
    langBtns.forEach((button) => button.addEventListener("click", () => {
      const selected = button.dataset.conciergeLang === "ko" ? "ko" : "en";
      if (selected === lang) return;
      synthesizer?.cancel();
      input.value = "";
      setLanguage(selected, true);
    }));
    if (voiceToggle) {
      voiceToggle.addEventListener("click", () => {
        if (!localVoice(lang)) return;
        speakEnabled = !speakEnabled;
        if (!speakEnabled) synthesizer?.cancel();
        updateVoiceToggle();
      });
      synthesizer?.addEventListener("voiceschanged", updateVoiceToggle);
    }
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const response = responseFor(input.value, lang);
      input.value = "";
      if (response.intent === "empty") {
        input.focus({ preventScroll: true });
        return;
      }
      if (response.language !== lang) {
        synthesizer?.cancel();
        setLanguage(response.language);
      }
      appendReply(response.intent, response.language);
      input.focus({ preventScroll: true });
    });

    setLanguage("en");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initConcierge, { once: true });
  else initConcierge();
})();
