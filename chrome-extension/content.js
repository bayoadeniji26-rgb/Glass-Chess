(() => {
  if (window.__glassChessXLoaded) return;
  window.__glassChessXLoaded = true;
  let overlay = null;

  function scanBoard() {
    const board = document.querySelector("wc-chess-board, chess-board, .board");
    if (!board) throw new Error("Chess.com board not found. Open a game first.");
    const rect = board.getBoundingClientRect();
    const pieces = [...board.querySelectorAll("piece, .piece")];
    if (!pieces.length) throw new Error("No pieces found on the board.");
    const squares = Array.from({ length: 8 }, () => Array(8).fill(""));
    for (const piece of pieces) {
      const cls = String(piece.className?.baseVal || piece.className || "");
      const code = cls.match(/(?:^|\\s)([wb][pnbrqk])(?:\\s|$)/i)?.[1]?.toLowerCase();
      if (!code) continue;
      const box = piece.getBoundingClientRect();
      const cx = box.left + box.width / 2 - rect.left;
      const cy = box.top + box.height / 2 - rect.top;
      let file = Math.floor((cx / rect.width) * 8);
      let rank = 7 - Math.floor((cy / rect.height) * 8);
      if (file < 0 || file > 7 || rank < 0 || rank > 7) continue;
      squares[rank][file] = code[0] === "w" ? code[1].toUpperCase() : code[1];
    }
    const rows = squares.map(row => {
      let out = "", empty = 0;
      for (const square of row) {
        if (!square) empty++;
        else { if (empty) out += empty; out += square; empty = 0; }
      }
      if (empty) out += empty;
      return out;
    });
    const turn = document.querySelector("[data-turn]")?.getAttribute("data-turn") === "black" ? "b" : "w";
    return rows.join("/") + " " + turn + " - - 0 1";
  }

  function buildOverlay() {
    if (overlay) return overlay;
    overlay = document.createElement("section");
    overlay.id = "glass-chess-x-overlay";
    overlay.innerHTML = `
      <header><span class="gcx-mark">♔</span><div><b>GLASS CHESS X</b><small>ANALYSIS COMPANION</small></div><button data-action="close" aria-label="Close">×</button></header>
      <div class="gcx-body"><div class="gcx-label">POSITION</div><div class="gcx-row"><span id="gcx-position-state">Waiting for board</span><button data-action="scan">SCAN</button></div>
      <div class="gcx-label">BEST MOVE</div><strong id="gcx-best">—</strong><p id="gcx-note">Open a game and scan its board, or use the side panel for full analysis.</p>
      <button class="gcx-primary" data-action="panel">OPEN FULL ANALYSIS</button></div>`;
    document.documentElement.appendChild(overlay);
    overlay.addEventListener("click", async event => {
      const action = event.target.closest("[data-action]")?.dataset.action;
      if (action === "close") overlay.hidden = true;
      if (action === "scan") {
        try {
          const fen = scanBoard();
          overlay.querySelector("#gcx-position-state").textContent = "Board detected";
          chrome.runtime.sendMessage({ type: "GCX_POSITION_UPDATED", fen }).catch(() => {});
          overlay.querySelector("#gcx-note").textContent = "Position sent to Glass Chess X. Open full analysis for Stockfish suggestions.";
        } catch (error) { overlay.querySelector("#gcx-note").textContent = error.message; }
      }
      if (action === "panel") chrome.runtime.sendMessage({ type: "GCX_OPEN_SIDE_PANEL" }).catch(() => {});
    });
    return overlay;
  }

  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message?.type === "GCX_TOGGLE_OVERLAY") {
      const node = buildOverlay();
      node.hidden = !node.hidden;
      sendResponse({ ok: true });
    }
    if (message?.type === "GCX_ANALYSIS_RESULT") {
      const node = buildOverlay();
      node.hidden = false;
      node.querySelector("#gcx-best").textContent = message.move || "—";
      node.querySelector("#gcx-note").textContent = "Suggested: " + (message.coordinates || "") + ". Analysis only; no automatic move was made.";
      sendResponse({ ok: true });
    }
    if (message?.type === "GCX_GET_POSITION") {
      try { sendResponse({ fen: scanBoard() }); }
      catch (error) { sendResponse({ error: error.message }); }
      return true;
    }
  });

  // The overlay is deliberately opt-in; it never appears over a game without a user action.
})();