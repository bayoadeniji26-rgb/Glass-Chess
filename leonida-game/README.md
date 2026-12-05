# Leonida Drive

A browser-based, low-poly 3D open-world prototype. It uses original procedural city geometry and placeholder character models; it does not use GTA game assets.

## System architecture

~~~text
leonida-game/
├── index.html
├── style.css
└── src/
    ├── engine.js       # WebGL detection and low-power Three.js renderer
    ├── physics.js      # Cannon-es world, gravity and static collision bodies
    ├── city.js         # Procedural starter district, streets, buildings and waterfront
    ├── character.js    # Articulated character rigs and micro-animation state machine
    ├── controls.js     # On-foot movement, jump/vault, swimming and sedan controls
    └── main.js         # Boot flow, follow/orbit camera, HUD and Character Study Mode
~~~

## Module 1: Core 3D engine and free roam

- Third-person follow camera; drag to orbit and use the mouse wheel to zoom.
- Original articulated placeholder rigs for Jason and Lucia; press Tab to switch.
- Walk, sprint, crouch, jump, vault over marked low walls, and swim near the coast.
- Press E near the parked sedan to enter or exit; WASD drives.
- Character Study Mode: press I to pause, orbit the selected character, cycle facial expressions, and inspect rig wireframe, outfit layers, profile and stats.
- Procedural actions: phone check (P), pickup (F), wave (H), and repair gesture (G).

## Graphics compatibility

The renderer requests a low-power context and disables costly antialiasing and shadows. It tries WebGL 2 with Three.js r170 first. If only WebGL 1 is exposed, it loads Three.js r162, the last release line before WebGL 1 support was removed. It caps the pixel ratio at 1 to reduce GPU load.

If the page reports that no WebGL context can be created, the browser or graphics driver is not exposing WebGL to the page. In Firefox, check Settings → General → Performance and enable hardware acceleration, fully quit and reopen Firefox, then inspect about:support → Graphics. See the Mozilla WebGL troubleshooting guide: https://support.mozilla.org/en-US/kb/upgrade-graphics-drivers-use-hardware-acceleration

## Controls

| Key | Action |
|---|---|
| W A S D / arrows | Move or drive |
| Shift | Sprint |
| C | Crouch |
| Space | Jump / swim stroke |
| E | Enter / exit the sedan |
| Tab | Switch protagonist |
| I | Character Study / Inspector Mode |
| P | Check phone animation |
| F | Pickup animation |
| H | Wave animation |
| G | Repair gesture |
| T | Sit pose |
| Escape | Pause / resume |
| Mouse drag | Orbit camera |
| Mouse wheel | Zoom camera |

## Run locally

From the repository root, start a local server with python3 -m http.server 5173, then open http://localhost:5173/leonida-game/.

## Roadmap boundary

This commit is Module 1 only. The campaign framework, home customization, shop interiors, save/export options, and expanded NPC systems belong in later modules. Gameplay remains a fictional, non-graphic exploration and life-simulation prototype.
