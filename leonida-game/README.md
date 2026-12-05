# Leonida Drive

A fictional, story-first 3D open-world prototype built with Three.js and Cannon-es. All city geometry, placeholder character rigs, vehicles, and music are original procedural assets.

## System architecture

~~~text
leonida-game/
├── index.html
├── style.css
└── src/
    ├── engine.js             # WebGL capability check; anti-aliased renderer and soft shadows
    ├── physics.js            # Cannon-es world, gravity, dynamic player body
    ├── city.js               # Expanded city grid, buildings, roads, service interiors
    ├── character.js          # Articulated Jason/Lucia/NPC rigs and micro-animations
    ├── controls.js            # Foot movement, sprint, crouch, vault, swim, sedan
    ├── cutscene-director.js  # Timed camera splines, subtitles, actor blocking, camera handoff
    ├── ambient-world.js      # Pedestrians, birds, aircraft, tree movement, day/night lights
    ├── map.js                # City map rendering and location directory
    ├── audio.js              # Original procedural ambient music and sound cues
    └── main.js               # Story state, UI, mission triggers and runtime coordinator
~~~

## Module 1: Core engine, story opening and cutscene director

- Three.js WebGL 2 renderer with a low-power request; older WebGL 1 contexts use the compatible Three.js r162 path.
- Cannon-es player body, ground contact and static building collision shapes.
- Expanded 620-unit city grid with colored road surfaces, sidewalks, building facades, glass, signs, palms, a beach and marina.
- Articulated low-poly character rigs with different silhouettes, hair and outfits for Jason and Lucia; named NPC rigs for Cal, Raul and Brian.
- Third-person camera is positioned behind the protagonist; press V to restore the rear follow view, drag to orbit, and use the wheel to zoom.
- WASD walking/driving, Shift sprint, C crouch, Space jump/brake, and E interactions.
- The sedan starts beside the player. Enter with E, drive with WASD, and exit with E.
- A story opening plays before control is handed to the player. The gold waterfront trigger starts a second multi-shot Jason/Lucia scene.
- CutsceneSequencer supports timestamped camera positions, look targets, FOV, dialogue, actor animation states and actor paths. It uses Catmull-Rom camera curves and a 1.5-second camera transition back to gameplay.
- The HUD hides during cutscenes; letterbox bars and subtitles fade in. Hold Space to skip.
- Protagonist switching is locked until the story milestone. Tab only switches after the game unlocks the partner.
- Character Study Mode pauses the simulation; I opens/closes it and Tab browses characters while inspecting. Rig wireframes and facial-expression presets are available.
- M opens the city map. Its service directory can set a GPS destination. P opens the phone and calls a story contact.
- The salon, clothing boutique, bank, auto shop, furniture shop, Key Lento house, Sunrise Café and generated residential buildings have real entrances and walkable interiors at their map locations. Interiors include furnishings, room lighting and location-specific props. Press E at a front entrance to go inside; explore on foot, press E near the exit to leave, or use E at the marked counter/service point to open a shop menu.
- Pedestrians, birds, a passing aircraft, wind in the palms, changing sky colors, a distant moving sun and street lights make the district feel alive. Nearby people can be approached and spoken to with E; browser speech synthesis provides temporary spoken dialogue where supported.
- A quiet original ambient synth pad starts after the player clicks Begin Story. Browsers generally require a user gesture before audio can play.

## Controls

| Key | Action |
|---|---|
| W A S D / arrows | Walk or drive |
| Shift | Sprint |
| C | Crouch |
| Space | Jump on foot; brake in the car; hold to skip cutscenes |
| E | Enter/exit the sedan or a building; talk to nearby people; advance dialogue |
| M | Open/close city map |
| P | Open/close phone |
| Tab | Switch protagonists after the story unlock; browse inspector targets in Study Mode |
| I | Open/close Character Study |
| F | Pick up gesture / shake a nearby palm |
| H | Wave gesture |
| G | Repair gesture |
| T | Sit pose |
| Escape | Pause / resume |
| Mouse drag | Orbit camera |
| V | Restore third-person camera framing |
| E / Space / Enter | Advance an NPC conversation |
| Mouse wheel | Zoom camera |

## Graphics troubleshooting

If the page reports that no WebGL context can be created, the browser or graphics driver is not exposing WebGL. In Firefox, inspect about:support → Graphics first. Check whether WebGL is enabled; update macOS through Apple menu → System Settings/Preferences → Software Update. In Settings → General → Performance, review the hardware-acceleration option. If WebGL is failing or the graphics driver is unstable, try toggling that option as a diagnostic and fully quit/reopen Firefox. Mozilla's guide: https://support.mozilla.org/en-US/kb/upgrade-graphics-drivers-use-hardware-acceleration

The renderer uses anti-aliasing, low-power GPU preference, a 1.0 pixel ratio and reduced soft-shadow map size for older integrated graphics. Final visual performance still depends on the browser, GPU and available graphics memory. This is a prototype; character models and the city are not intended to match the detail of a commercial AAA game.

## Roadmap

Module 1 establishes the story director, controls, first city district, map, phone, service entrances and character rigs. Later modules can add the full multi-chapter campaign, richer NPC schedules and dialogue, safehouse furnishing and repairs, deeper store customization, save/load settings, and further city districts.
