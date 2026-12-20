import { Chess } from "./vendor/chess.js";
import { GlassChessEngine } from "./engine.js";

const $ = id => document.getElementById(id);
const engine = new GlassChessEngine();
let latestFen = $("fen").value;
let latestMove = null;

function status(value) { $("engine-status").textContent = value; }
function setPosition(fen) {
  try {
    const chess = new Chess(fen);
    latestFen = chess.fen();
    $("fen").value = latestFen;
    $("move-explain").textContent = "Position loaded · " + (chess.turn() === "w" ? "White" : "Black") + " to move.";
    return true;
  } catch {
    $("move-explain").textContent = "That FEN is invalid. Check the position and try again.";
    return false;
  }
}
function sanFor(fen, uci) {
  const chess = new Chess(fen);
  const from = uci.slice(0, 2), to = uci.slice(2, 4);
  const promotion = uci[4] || "q";
  const move = chess.move({ from, to, promotion });
  return move ? move.san : uci;
}

$("scan-board").addEventListener("click", async () => {
  status("SCANNING");
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const result = await chrome.tabs.sendMessage(tab.id, { type: "GCX_GET_POSITION" });
    if (!result?.fen) throw new Error(result?.error || "No supported chessboard found.");
    setPosition(result.fen);
    status("POSITION LOADED");
  } catch (error) {
    status("SCAN UNAVAILABLE");
    $("move-explain").textContent = error.message || "Open a Chess.com game or paste a FEN manually.";
  }
});

$("analyze").addEventListener("click", async () => {
  if (!setPosition($("fen").value)) return;
  $("analyze").disabled = true;
  $("best-move").textContent = "…";
  $("eval").textContent = "—";
  status("THINKING");
  try {
    const uci = await engine.analyze(latestFen, {
      depth: Number($("depth").value),
      skill: Number($("skill").value),
      onInfo: line => {
        const d = line.match(/\bdepth (\d+)/);
        const score = line.match(/\bscore (cp|mate) (-?\d+)/);
        const pv = line.match(/\bpv (.+)$/);
        if (d) $("depth-readout").textContent = "DEPTH " + d[1];
        if (score) {
          const value = score[1] === "mate" ? "M" + score[2] : (Number(score[2]) / 100).toFixed(2);
          $("eval").textContent = value;
          if (score[1] === "cp") {
            const cp = Math.max(-500, Math.min(500, Number(score[2])));
            $("eval-fill").style.width = (50 + cp / 10) + "%";
          }
        }
        if (pv) $("engine-line").textContent = "Line: " + pv[1].split(" ").slice(0, 6).join(" ");
      }
    });
    if (!uci || uci === "(none)") throw new Error("No legal move found.");
    latestMove = uci;
    $("best-move").textContent = sanFor(latestFen, uci);
    $("move-explain").textContent = "Suggested move: " + uci.slice(0, 2) + " → " + uci.slice(2, 4) + ". This is a suggestion, not an automatic move.";
    const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (activeTab?.id) chrome.tabs.sendMessage(activeTab.id, {
      type: "GCX_ANALYSIS_RESULT",
      move: sanFor(latestFen, uci),
      coordinates: uci.slice(0, 2) + " → " + uci.slice(2, 4)
    }).catch(() => {});
    status("ANALYSIS READY");
  } catch (error) {
    status("ENGINE ERROR");
    $("move-explain").textContent = error.message;
  } finally {
    $("analyze").disabled = false;
  }
});

chrome.runtime.onMessage.addListener(message => {
  if (message?.type === "GCX_POSITION_UPDATED" && message.fen) {
    setPosition(message.fen);
    status("BOARD SYNCED");
  }
});
chrome.tabs.query({ active: true, currentWindow: true }).then(([tab]) => {
  if (tab?.id) chrome.tabs.sendMessage(tab.id, { type: "GCX_GET_POSITION" })
    .then(result => { if (result?.fen) setPosition(result.fen); }).catch(() => {});
});
window.addEventListener("pagehide", () => engine.dispose(), { once: true });