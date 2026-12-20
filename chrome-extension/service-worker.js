chrome.runtime.onInstalled.addListener(() => {
  chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: false }).catch(() => {});
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type === "GCX_OPEN_SIDE_PANEL") {
    const windowId = sender.tab?.windowId ?? message.windowId;
    if (Number.isInteger(windowId)) {
      chrome.sidePanel.open({ windowId }).then(() => sendResponse({ ok: true }))
        .catch(error => sendResponse({ ok: false, error: error.message }));
      return true;
    }
  }
  return false;
});