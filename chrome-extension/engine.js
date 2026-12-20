import { Chess } from "./vendor/chess.js";

export class GlassChessEngine {
  constructor() {
    this.worker = null;
    this.ready = false;
    this.pending = null;
    this.infoHandler = null;
  }

  async start() {
    if (this.ready) return;
    if (this.starting) return this.starting;
    this.starting = new Promise((resolve, reject) => {
      const worker = new Worker(chrome.runtime.getURL("engine/stockfish.worker.js"));
      this.worker = worker;
      const timeout = setTimeout(() => {
        worker.terminate();
        this.worker = null;
        reject(new Error("Stockfish startup timed out."));
      }, 20000);
      const onMessage = event => {
        const line = String(event.data || "").trim();
        if (line === "uciok") worker.postMessage("isready");
        if (line === "readyok" && !this.ready) {
          this.ready = true;
          clearTimeout(timeout);
          worker.removeEventListener("message", onMessage);
          resolve();
        }
        if (line.startsWith("info")) this.infoHandler?.(line);
        if (line.startsWith("bestmove") && this.pending) {
          const pending = this.pending;
          this.pending = null;
          pending.resolve(line.split(/\s+/)[1] || null);
        }
      };
      worker.addEventListener("message", onMessage);
      worker.addEventListener("error", error => {
        clearTimeout(timeout);
        this.ready = false;
        reject(error);
      }, { once: true });
      worker.postMessage("uci");
    }).finally(() => { this.starting = null; });
    return this.starting;
  }

  async analyze(fen, { depth = 14, skill = 20, onInfo } = {}) {
    const chess = new Chess(fen);
    if (chess.isGameOver()) throw new Error("This position is already over.");
    await this.start();
    if (this.pending) throw new Error("The engine is already analyzing.");
    this.infoHandler = onInfo || null;
    this.worker.postMessage("setoption name Skill Level value " + Math.max(0, Math.min(20, Number(skill) || 0)));
    this.worker.postMessage("position fen " + chess.fen());
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        if (this.pending?.resolve === finish) {
          this.pending = null;
          reject(new Error("Analysis timed out. Try a lower depth."));
        }
      }, 45000);
      const finish = move => { clearTimeout(timeout); resolve(move); };
      this.pending = { resolve: finish, reject };
      this.worker.postMessage("go depth " + Math.max(1, Math.min(24, Number(depth) || 14)));
    });
  }

  stop() {
    if (this.worker && this.pending) this.worker.postMessage("stop");
  }

  dispose() {
    this.stop();
    this.worker?.terminate();
    this.worker = null;
    this.ready = false;
    this.pending = null;
  }
}