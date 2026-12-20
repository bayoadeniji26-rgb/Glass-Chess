import { cp, mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";

const root = process.cwd();
const extension = resolve(root, "chrome-extension");
const engineDir = resolve(extension, "engine");
const vendorDir = resolve(extension, "vendor");

await mkdir(engineDir, { recursive: true });
await mkdir(vendorDir, { recursive: true });

const engineSource = resolve(root, "public/engine");
for (const name of ["stockfish.worker.js", "stockfish-19-lite-single.js", "stockfish-19-lite-single.wasm"]) {
  await cp(resolve(engineSource, name), resolve(engineDir, name));
}
await cp(resolve(root, "node_modules/chess.js/dist/esm/chess.js"), resolve(vendorDir, "chess.js"));

console.log("Glass Chess X extension assets copied from the existing Glass Chess project.");
console.log("Load chrome-extension/ as an unpacked extension in chrome://extensions.");