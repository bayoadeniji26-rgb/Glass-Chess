async function loadCannon() {
  try {
    return await import("https://cdn.jsdelivr.net/npm/cannon-es@0.20.0/dist/cannon-es.js");
  } catch (primaryError) {
    try {
      return await import("https://esm.sh/cannon-es@0.20.0");
    } catch (fallbackError) {
      throw new Error("The physics module could not load. Reload the page after checking your connection.");
    }
  }
}

export async function createPhysics() {
  const CANNON = await loadCannon();
  const world = new CANNON.World({
    gravity: new CANNON.Vec3(0, -18, 0)
  });

  world.broadphase = new CANNON.SAPBroadphase(world);
  world.allowSleep = true;
  world.solver.iterations = 7;
  world.defaultContactMaterial.friction = 0.45;
  world.defaultContactMaterial.restitution = 0.02;

  const ground = new CANNON.Body({ mass: 0 });
  ground.addShape(new CANNON.Plane());
  ground.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
  world.addBody(ground);

  function addStaticBox(x, y, z, halfX, halfY, halfZ) {
    const body = new CANNON.Body({
      mass: 0,
      position: new CANNON.Vec3(x, y, z)
    });
    body.addShape(new CANNON.Box(new CANNON.Vec3(halfX, halfY, halfZ)));
    world.addBody(body);
    return body;
  }

  function step(dt) {
    world.step(1 / 60, Math.min(dt, 0.05), 3);
  }

  return {
    CANNON: CANNON,
    world: world,
    addStaticBox: addStaticBox,
    step: step
  };
}
