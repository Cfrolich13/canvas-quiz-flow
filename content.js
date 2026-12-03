// Canvas Quiz Flow: keyboard shortcuts for Canvas New Quizzes (one question at a time).
//
//   1-9            select answer option N
//   Shift + 1-9    select option N, then go to the next question
//   Enter / J      next question (never presses Submit)
//   K              previous question
//                  (J and K can be swapped on the extension's options page)
//   U              jump to the next unanswered question
//
// Selectors use Canvas's data-automation attributes, which are stable test
// hooks, not the generated css-xxxx class names that change between builds.

(() => {
  "use strict";

  const SEL = {
    quiz: '[data-automation="sdk-take-component"]',
    question: '[data-automation="sdk-take-item-question"]',
    next: '[data-automation="sdk-oqaat-next-or-submit-button"]',
    prev: '[data-automation="sdk-oqaat-previous-button"]',
    position: '[data-automation="sdk-position-box-text"] [aria-hidden="true"]',
    sidebarItem: '[data-automation="sdk-sidebar-item-button"]',
    unansweredDot: '[data-automation="sdk-take-sidebar-item-unanswered-dot"]',
  };

  // Inputs where keys should behave normally (typing an answer, etc.).
  const NON_TEXT_INPUT_TYPES = new Set(["radio", "checkbox", "button", "submit", "reset"]);

  function isTypingTarget(el) {
    if (!el) return false;
    if (el.isContentEditable) return true;
    const tag = el.tagName;
    if (tag === "TEXTAREA" || tag === "SELECT") return true;
    if (tag === "INPUT") return !NON_TEXT_INPUT_TYPES.has((el.type || "").toLowerCase());
    return false;
  }

  function isVisible(el) {
    return !!el && el.getClientRects().length > 0;
  }

  // --- Answer selection ----------------------------------------------------

  function answerInputs() {
    const q = document.querySelector(SEL.question);
    if (!q) return [];
    return [...q.querySelectorAll('input[type="radio"], input[type="checkbox"]')].filter(
      (i) => !i.disabled
    );
  }

  function selectOption(n) {
    const inputs = answerInputs();
    const input = inputs[n - 1];
    if (!input) {
      toast(inputs.length ? `No option ${n} (this question has ${inputs.length})` : "No options to select here");
      return false;
    }
    // A real click keeps Canvas's React state in sync. Radios ignore a click
    // when already checked; checkboxes toggle, matching a mouse click.
    input.click();
    return true;
  }

  // --- Navigation ----------------------------------------------------------

  function navButton(selector) {
    const buttons = [...document.querySelectorAll(selector)];
    return buttons.find(isVisible) || buttons[0] || null;
  }

  function isNextNotSubmit(btn) {
    const text = (btn.textContent || "").trim();
    return /next/i.test(text) && !/submit/i.test(text);
  }

  function goNext() {
    const btn = navButton(SEL.next);
    if (!btn) return;
    if (!isNextNotSubmit(btn)) {
      toast("Last question: click Submit yourself when you're ready");
      return;
    }
    if (btn.disabled || btn.getAttribute("aria-disabled") === "true") return;
    btn.click();
  }

  function goPrev() {
    const btn = navButton(SEL.prev);
    if (!btn || btn.disabled || btn.getAttribute("aria-disabled") === "true") {
      toast("Already on the first question");
      return;
    }
    btn.click();
  }

  function currentPosition() {
    const el = document.querySelector(SEL.position);
    const n = el ? parseInt(el.textContent, 10) : NaN;
    return Number.isFinite(n) ? n : null;
  }

  function itemPosition(link) {
    // data-automation-item-id looks like "9670678_14"; the suffix is the position.
    const id = link.getAttribute("data-automation-item-id") || "";
    const n = parseInt(id.split("_").pop(), 10);
    return Number.isFinite(n) ? n : null;
  }

  function goNextUnanswered() {
    const items = [...document.querySelectorAll(SEL.sidebarItem)];
    if (!items.length) {
      toast("Open the question list (sidebar) to use U");
      return;
    }
    const current = currentPosition();
    const unanswered = items
      .map((link) => {
        // Each sidebar row holds the dot and the link under one wrapper.
        const row = link.closest(`div:has(> ${SEL.unansweredDot})`);
        return { link, pos: itemPosition(link), unanswered: !!row };
      })
      .filter((it) => it.unanswered && it.pos !== null && it.pos !== current)
      .sort((a, b) => a.pos - b.pos);

    if (!unanswered.length) {
      toast("Every other question is answered");
      return;
    }
    const target = unanswered.find((it) => current === null || it.pos > current) || unanswered[0];
    target.link.click();
  }

  // --- Feedback ------------------------------------------------------------

  let toastEl = null;
  let toastTimer = null;

  function toast(message) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.setAttribute("role", "status");
      toastEl.setAttribute("aria-live", "polite");
      Object.assign(toastEl.style, {
        position: "fixed",
        bottom: "24px",
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: "2147483647",
        background: "#2d3b45",
        color: "#fff",
        font: "14px/1.4 system-ui, sans-serif",
        padding: "8px 14px",
        borderRadius: "6px",
        boxShadow: "0 2px 8px rgba(0,0,0,.25)",
        pointerEvents: "none",
        transition: "opacity .15s",
        opacity: "0",
      });
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = message;
    toastEl.style.opacity = "1";
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (toastEl.style.opacity = "0"), 1800);
  }

  // --- Settings (set on the extension's options page) -----------------------

  const settings = { swapJK: false };

  if (typeof chrome !== "undefined" && chrome.storage) {
    chrome.storage.sync.get(settings, (stored) => Object.assign(settings, stored));
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === "sync" && changes.swapJK) settings.swapJK = !!changes.swapJK.newValue;
    });
  }

  // --- Key handling --------------------------------------------------------

  function digitFromCode(code) {
    const m = /^(?:Digit|Numpad)([1-9])$/.exec(code);
    return m ? parseInt(m[1], 10) : null;
  }

  function onKeyDown(e) {
    if (e.defaultPrevented || e.isComposing || e.repeat) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (!document.querySelector(SEL.quiz)) return; // not on a quiz-taking page
    if (isTypingTarget(e.target)) return;

    const digit = digitFromCode(e.code);
    if (digit !== null) {
      e.preventDefault();
      if (selectOption(digit) && e.shiftKey) {
        // Give Canvas a moment to record the answer before moving on.
        setTimeout(goNext, 60);
      }
      return;
    }

    if (e.shiftKey) return;

    // Leave Enter alone on buttons and links so it still activates them.
    if (e.key === "Enter") {
      const tag = e.target && e.target.tagName;
      if (tag === "BUTTON" || tag === "A") return;
      e.preventDefault();
      goNext();
      return;
    }

    switch (e.key.toLowerCase()) {
      case "j":
        e.preventDefault();
        settings.swapJK ? goPrev() : goNext();
        break;
      case "k":
        e.preventDefault();
        settings.swapJK ? goNext() : goPrev();
        break;
      case "u":
        e.preventDefault();
        goNextUnanswered();
        break;
    }
  }

  // Capture phase so Canvas's own handlers can't swallow the keys first.
  document.addEventListener("keydown", onKeyDown, true);
})();
