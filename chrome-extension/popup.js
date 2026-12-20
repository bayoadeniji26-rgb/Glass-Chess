const status = document.getElementById("status");
async function activeTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab;
}
document.getElementById("toggle-overlay").addEventListener("click", async () => {
  const tab = await activeTab();
  if (!tab?.id || !/^https?:\/\/(www\.)?chess\.com\//.test(tab.url || "")) {
    status.textContent = "OPEN CHESS.COM";
    return;
  }
  try {
    await chrome.tabs.sendMessage(tab.id, { type: "GCX_TOGGLE_OVERLAY" });
    window.close();
  } catch { status.textContent = "REFRESH CHESS.COM"; }
});
document.getElementById("open-sidepanel").addEventListener("click", async () => {
  const tab = await activeTab();
  if (!tab?.id) return;
  const result = await chrome.runtime.sendMessage({ type: "GCX_OPEN_SIDE_PANEL", windowId: tab.windowId });
  if (result?.ok) window.close();
  else status.textContent = "PANEL UNAVAILABLE";
});