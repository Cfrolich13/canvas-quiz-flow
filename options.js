const box = document.getElementById("swapJK");
const saved = document.getElementById("saved");

chrome.storage.sync.get({ swapJK: false }, ({ swapJK }) => {
  box.checked = swapJK;
});

box.addEventListener("change", () => {
  chrome.storage.sync.set({ swapJK: box.checked }, () => {
    saved.textContent = "Saved. Applies to open quiz tabs right away.";
  });
});
