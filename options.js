const DEFAULTS = { swapJK: false, submitShortcut: false };
const saved = document.getElementById("saved");

if (!/Mac|iPhone|iPad/.test(navigator.platform)) {
  for (const el of document.querySelectorAll(".submit-keys")) el.textContent = "Ctrl+Enter";
}

chrome.storage.sync.get(DEFAULTS, (stored) => {
  for (const key of Object.keys(DEFAULTS)) {
    const box = document.getElementById(key);
    box.checked = !!stored[key];
    box.addEventListener("change", () => {
      chrome.storage.sync.set({ [key]: box.checked }, () => {
        saved.textContent = "Saved. Applies to open quiz tabs right away.";
      });
    });
  }
});
