# Glass Chess X

Chrome Manifest V3 companion for the Glass Chess project. It adds an opt-in floating panel and a Chrome side panel for Stockfish analysis on Chess.com.

## Build

From the repository root:

```bash
npm install
npm run build:extension
```

The build copies the existing Stockfish 19 worker, JavaScript and WASM files from `public/engine/`, plus the installed `chess.js` module, into this extension directory. The original Glass Chess website files are not modified by the extension.

## Install locally

1. Run the build command.
2. Open `chrome://extensions`.
3. Enable Developer mode.
4. Choose **Load unpacked** and select this `chrome-extension` directory.
5. Open Chess.com, refresh the tab, then click the Glass Chess X toolbar icon.
6. Use **Show floating panel** or **Open Chrome side panel**.

## Current scope

- Stockfish 19 analysis from a FEN position.
- Best-move SAN display and UCI move coordinates.
- Adjustable search depth and engine skill.
- Opt-in board scan using the visible board's piece DOM elements.
- Manual FEN entry when board scanning is unavailable.
- No automated move execution.

Board scanning is best-effort because Chess.com can change its board DOM and orientation. Verify the scanned position before relying on analysis. The side panel accepts a FEN directly as a fallback.

## Responsible use

Use analysis only in self-analysis, lessons, puzzles, and games where outside assistance is allowed. The extension does not automate moves in live games.

## Architecture

- `content.js`: opt-in Chess.com board scanner and floating overlay.
- `panel.js`: side-panel UI and analysis orchestration.
- `engine.js`: Stockfish UCI worker wrapper, using the project's existing engine assets.
- `build-extension.mjs`: copies shared engine assets and chess.js into the extension package.
