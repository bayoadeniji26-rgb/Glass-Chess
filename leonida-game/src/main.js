import { createEngine } from "./engine.js";
import { createPhysics } from "./physics.js";
import { buildCity } from "./city.js";
import { createCharacter, MicroAnimationController, setRigWireframe } from "./character.js";
import { PlayerController } from "./controls.js";

const $ = id => document.getElementById(id);
const canvas = $("game-canvas");
const keys = Object.create(null);

let THREE;
let renderer;
let player;
let running = false;
let paused = false;
let inspecting = false;
let activeCharacter = 0;
let cameraYaw = 0.3;
let cameraPitch = 0.24;
let cameraDistance = 8.5;
let lastTime = 0;
let elapsed = 0;
let toastTimer = 0;

function message(text) {
  $("toast").textContent = text;
  $("toast").classList.add("show");
  toastTimer = 2.4;
}

function showBootError(error) {
  $("loading-panel").classList.add("hidden");
  $("enter-panel").classList.add("hidden");
  $("engine-error").classList.remove("hidden");
  $("intro-kicker").textContent = "VICE CITY IS TEMPORARILY UNAVAILABLE";
  $("engine-error-copy").textContent = (error && error.message) ?
    error.message : "The browser could not initialize the 3D engine.";
}

function setProgress(value, label, tip) {
  $("loading-bar").style.width = value + "%";
  $("loading-percent").textContent = String(value).padStart(2, "0") + "%";
  $("loading-status").textContent = label;
  $("loading-tip").textContent = tip;
}

function setCharacter(index) {
  activeCharacter = index % characters.length;
  const item = characters[activeCharacter];
  player.setCharacter(item.rig, item.animator);
  $("character-name").textContent = item.rig.name.toUpperCase();
  $("inspector-name").textContent = item.rig.name;
  $("inspector-bio").textContent = item.rig.bio;
  $("inspector-layers").textContent = item.rig.layerTags.join(" · ");
  $("inspector-stats").textContent =
    "STAMINA " + item.rig.stats.stamina +
    "  /  MOBILITY " + item.rig.stats.mobility +
    "  /  FOCUS " + item.rig.stats.focus;
  $("inspector-expression").textContent = "EXPRESSION: " + item.rig.expression.toUpperCase();
  if (inspecting) setCharacterWireframe(true);
}

const characters = [];

function setCharacterWireframe(enabled) {
  characters.forEach(item => setRigWireframe(item.rig, enabled));
}

function toggleInspector() {
  inspecting = !inspecting;
  $("inspector-panel").classList.toggle("hidden", !inspecting);
  $("inspector-hint").classList.toggle("hidden", !inspecting);
  if (inspecting) {
    paused = true;
    clearKeys();
    setCharacterWireframe(true);
    message("Character Study Mode — drag to orbit; wheel to zoom.");
  } else {
    setCharacterWireframe(false);
    paused = false;
    message("Back to free roam.");
  }
}

function clearKeys() {
  Object.keys(keys).forEach(key => { keys[key] = false; });
}

function getCameraTarget() {
  if (player.inVehicle) {
    return player.vehicle.root.position.clone().add(new THREE.Vector3(0, 1.1, 0));
  }
  return player.rig.root.position.clone().add(new THREE.Vector3(0, 1.3, 0));
}

function updateCamera(dt) {
  const target = getCameraTarget();
  if (inspecting) {
    const radius = Math.max(2.7, cameraDistance * 0.66);
    const orbit = elapsed * 0.16 + cameraYaw;
    const focus = target.clone().add(new THREE.Vector3(0, 0.3, 0));
    const destination = new THREE.Vector3(
      focus.x + Math.sin(orbit) * radius,
      focus.y + 1.0 + Math.sin(cameraPitch) * 1.7,
      focus.z + Math.cos(orbit) * radius
    );
    camera.position.lerp(destination, 1 - Math.exp(-dt * 3.5));
    camera.lookAt(focus);
    return;
  }

  const distance = player.inVehicle ? cameraDistance + 2 : cameraDistance;
  const horizontal = distance * Math.cos(cameraPitch);
  const destination = new THREE.Vector3(
    target.x + Math.sin(cameraYaw) * horizontal,
    target.y + 1.4 + Math.sin(cameraPitch) * distance,
    target.z + Math.cos(cameraYaw) * horizontal
  );
  camera.position.lerp(destination, 1 - Math.exp(-dt * 5));
  camera.lookAt(target);
}

function resize() {
  if (!renderer) return;
  const width = canvas.clientWidth || 960;
  const height = canvas.clientHeight || 540;
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}

let scene;
let camera;
let city;
let physics;
let clock;

async function boot() {
  setProgress(12, "CHECKING GRAPHICS", "Choosing the most compatible graphics mode.");
  const engine = await createEngine(canvas);
  THREE = engine.THREE;
  renderer = engine.renderer;

  setProgress(42, "BUILDING THE CITY", "Generating the starter streets and waterfront.");
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x9bbabd);
  scene.fog = new THREE.Fog(0x9bbabd, 95, 240);

  camera = new THREE.PerspectiveCamera(62, 16 / 9, 0.1, 420);
  camera.position.set(0, 8, 12);

  scene.add(new THREE.HemisphereLight(0xdaf3ff, 0x64715f, 1.9));
  const sun = new THREE.DirectionalLight(0xffe0bb, 2.2);
  sun.position.set(-45, 75, -55);
  scene.add(sun);

  physics = await createPhysics();
  city = buildCity(THREE, scene, physics);

  setProgress(72, "RIGGING THE PROTAGONISTS", "Preparing the character controls and animation states.");
  const jason = createCharacter(THREE, {
    name: "Jason",
    skinColor: 0xb98360,
    shirtColor: 0x557a7c,
    pantsColor: 0x343c49,
    hairColor: 0x292522,
    layers: ["linen shirt", "dark trousers", "casual shoes", "short hair"],
    bio: "A practical, observant local trying to build a steadier life on the south coast.",
    stats: { stamina: 82, mobility: 74, focus: 78 }
  });
  const lucia = createCharacter(THREE, {
    name: "Lucia",
    skinColor: 0xa86f50,
    shirtColor: 0x9d6559,
    pantsColor: 0x273847,
    hairColor: 0x211d1c,
    layers: ["casual top", "coastal trousers", "street shoes", "tied-back hair"],
    bio: "A determined Vice City resident focused on independence, family and a fresh start.",
    stats: { stamina: 76, mobility: 84, focus: 86 }
  });

  characters.push(
    { rig: jason, animator: new MicroAnimationController(jason) },
    { rig: lucia, animator: new MicroAnimationController(lucia) }
  );
  scene.add(jason.root, lucia.root);
  lucia.root.visible = false;

  player = new PlayerController(
    THREE,
    physics,
    scene,
    city,
    jason,
    characters[0].animator,
    message
  );

  setProgress(92, "CALIBRATING THE CAMERA", "Third-person orbit and follow camera are ready.");
  resize();
  window.addEventListener("resize", resize);

  setCharacter(0);
  $("graphics-mode").textContent = engine.graphicsMode;
  $("loading-panel").classList.add("hidden");
  $("enter-panel").classList.remove("hidden");
  $("intro-kicker").textContent = "THE CITY IS READY TO EXPLORE";
  $("start-button").disabled = false;
  $("start-button").focus();
  clock = new THREE.Clock();
  requestAnimationFrame(loop);
}

function loop(timestamp) {
  requestAnimationFrame(loop);
  const dt = Math.min((timestamp - (lastTime || timestamp)) / 1000, 0.04);
  lastTime = timestamp;
  elapsed += dt;

  if (running && !paused && !inspecting) {
    player.update(dt, keys, cameraYaw);
    $("speed").textContent = String(player.getSpeedMph()).padStart(3, "0");
    $("vehicle-state").textContent = player.inVehicle ? "DRIVING" : (player.isSwimming ? "SWIMMING" : "ON FOOT");
    $("status-line").textContent = player.inVehicle ?
      "SEDAN ACTIVE · E TO EXIT" : "FREE ROAM · TAB SWITCHES CHARACTER · I CHARACTER STUDY";
  }

  updateCamera(dt);
  if (toastTimer > 0) {
    toastTimer -= dt;
    if (toastTimer <= 0) $("toast").classList.remove("show");
  }
  if (renderer && scene && camera) renderer.render(scene, camera);
}

$("start-button").addEventListener("click", () => {
  running = true;
  paused = false;
  $("start-overlay").classList.add("hidden");
  $("pause-overlay").classList.add("hidden");
  message("Welcome to Vice City. Explore on foot or enter the sedan.");
});

$("resume-button").addEventListener("click", () => {
  paused = false;
  $("pause-overlay").classList.add("hidden");
});

$("reset-button").addEventListener("click", () => {
  if (player) player.reset();
  paused = false;
  $("pause-overlay").classList.add("hidden");
});

$("study-close").addEventListener("click", () => {
  if (inspecting) toggleInspector();
});

$("expression-button").addEventListener("click", () => {
  const rig = characters[activeCharacter].rig;
  const choices = ["neutral", "focused", "curious", "cheerful"];
  const next = (choices.indexOf(rig.expression) + 1) % choices.length;
  rig.setExpression(choices[next]);
  $("inspector-expression").textContent = "EXPRESSION: " + rig.expression.toUpperCase();
});

window.addEventListener("keydown", event => {
  const key = event.key.toLowerCase();
  if (key === "tab" || ["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) event.preventDefault();

  if (key === "enter" && !running && !$("enter-panel").classList.contains("hidden")) {
    $("start-button").click();
    return;
  }
  if (key === "i" && running) {
    if (!inspecting) toggleInspector();
    return;
  }
  if (inspecting) {
    if (key === "escape" || key === "i") toggleInspector();
    if (key === "tab") setCharacter(activeCharacter + 1);
    return;
  }

  keys[key] = true;
  if (key === "escape" && running) {
    paused = !paused;
    $("pause-overlay").classList.toggle("hidden", !paused);
    clearKeys();
  }
  if (!running || paused || !player) return;
  if (key === "e") player.interactVehicle();
  if (key === " " && !player.inVehicle) player.jump();
  if (key === "r") player.reset();
  if (key === "tab") {
    event.preventDefault();
    setCharacter(activeCharacter + 1);
    message("Now playing as " + characters[activeCharacter].rig.name + ".");
  }
  if (key === "p") player.animator.play("phone", 1.6);
  if (key === "f") player.animator.play("pickup", 0.85);
  if (key === "h") player.animator.play("wave", 1.0);
  if (key === "g") player.animator.play("repair", 1.1);
  if (key === "t") player.animator.play("sit", 1.4);
});

window.addEventListener("keyup", event => {
  keys[event.key.toLowerCase()] = false;
});
window.addEventListener("blur", clearKeys);

canvas.addEventListener("pointerdown", event => {
  if (!running || (paused && !inspecting)) return;
  canvas.setPointerCapture(event.pointerId);
  canvas.dataset.dragX = String(event.clientX);
  canvas.dataset.dragY = String(event.clientY);
});
canvas.addEventListener("pointermove", event => {
  if (!canvas.hasPointerCapture(event.pointerId)) return;
  const oldX = Number(canvas.dataset.dragX || event.clientX);
  const oldY = Number(canvas.dataset.dragY || event.clientY);
  cameraYaw -= (event.clientX - oldX) * 0.006;
  cameraPitch = THREE.MathUtils.clamp(
    cameraPitch + (event.clientY - oldY) * 0.003,
    -0.12,
    0.72
  );
  canvas.dataset.dragX = String(event.clientX);
  canvas.dataset.dragY = String(event.clientY);
});
canvas.addEventListener("pointerup", event => {
  if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
});
canvas.addEventListener("wheel", event => {
  if (!running) return;
  cameraDistance = THREE.MathUtils.clamp(cameraDistance + event.deltaY * 0.008, 4.5, 14);
}, { passive: true });

canvas.addEventListener("webglcontextlost", event => {
  event.preventDefault();
  running = false;
  showBootError(new Error("The graphics context was lost. Close other graphics-heavy tabs, then reload Leonida Drive."));
});

window.addEventListener("beforeunload", clearKeys);

boot().catch(showBootError);
