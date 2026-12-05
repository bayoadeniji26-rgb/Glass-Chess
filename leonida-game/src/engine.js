const CDN = "https://cdn.jsdelivr.net/npm/";
const FALLBACK = "https://unpkg.com/";

async function importThree(version) {
  const path = "three@" + version + "/build/three.module.js";
  try {
    return await import(CDN + path);
  } catch (primaryError) {
    try {
      return await import(FALLBACK + path);
    } catch (fallbackError) {
      throw new Error("Three.js could not load from either graphics CDN. Check the internet connection and reload.");
    }
  }
}

export async function createEngine(canvas) {
  const attributes = {
    alpha: false,
    antialias: false,
    depth: true,
    stencil: false,
    premultipliedAlpha: false,
    preserveDrawingBuffer: false,
    powerPreference: "low-power",
    failIfMajorPerformanceCaveat: false
  };

  let gl = null;
  let version = "";
  let webgl2 = false;

  try {
    gl = canvas.getContext("webgl2", attributes);
    if (gl) {
      webgl2 = true;
      version = "0.170.0";
    } else {
      gl = canvas.getContext("webgl", attributes) ||
        canvas.getContext("experimental-webgl", attributes);
      version = "0.162.0";
    }
  } catch (error) {
    gl = null;
  }

  if (!gl) {
    throw new Error(
      "This browser did not provide a WebGL graphics context. In Firefox, open Settings → General → Performance, turn on hardware acceleration, quit Firefox completely, and reopen it. Then check about:support → Graphics for WebGL status."
    );
  }

  const THREE = await importThree(version);
  if (!THREE || !THREE.WebGLRenderer || !THREE.Scene || !THREE.Vector3) {
    throw new Error("Three.js loaded, but its renderer module is incomplete. Reload the game and check the browser console.");
  }
  // Publish the module namespace for any shared runtime helpers that expect the THREE name.
  globalThis.THREE = THREE;
  let renderer;

  try {
    renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      context: gl,
      antialias: false,
      alpha: false,
      powerPreference: "low-power",
      failIfMajorPerformanceCaveat: false
    });
  } catch (error) {
    throw new Error("The browser created a graphics context, but Three.js could not use it: " + error.message);
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1));
  renderer.setSize(canvas.clientWidth || 960, canvas.clientHeight || 540, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = false;
  renderer.info.autoReset = true;

  return {
    THREE: THREE,
    renderer: renderer,
    graphicsMode: webgl2 ? "WebGL 2 · low-power" : "WebGL 1 compatibility · low-power"
  };
}
