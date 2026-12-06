/**
 * Module 1 — third-person follow camera.
 * Spring-arm collision, shoulder offset, smooth orbit target and speed FOV.
 */
export class ThirdPersonCamera {
  constructor(THREE, scene) {
    this.THREE = THREE;
    this.scene = scene;
    this.raycaster = new THREE.Raycaster();
    this.lookHelper = new THREE.Object3D();
    this.lastPosition = new THREE.Vector3();
    this.lastTarget = new THREE.Vector3();
    this.initialized = false;
  }

  isExcluded(object, roots = []) {
    let node = object;
    while (node) {
      if (roots.includes(node) || node.userData?.cameraIgnore) return true;
      node = node.parent;
    }
    return false;
  }

  isTransparent(object) {
    const materials = Array.isArray(object.material)
      ? object.material
      : [object.material];
    return materials.length > 0 && materials.every(material =>
      material && (material.transparent && material.opacity < 0.92 || material.depthWrite === false)
    );
  }

  getPose(target, yaw, pitch, distance, options = {}) {
    const THREE = this.THREE;
    const inVehicle = !!options.inVehicle;
    const inInterior = !!options.inInterior;
    const clampedPitch = THREE.MathUtils.clamp(pitch, -0.08, 0.72);
    const armLength = THREE.MathUtils.clamp(
      distance,
      inInterior ? 4.8 : 7.4,
      inVehicle ? 18 : 16
    );
    const cosPitch = Math.cos(clampedPitch);
    const direction = new THREE.Vector3(
      Math.sin(yaw) * cosPitch,
      Math.sin(clampedPitch),
      Math.cos(yaw) * cosPitch
    ).normalize();
    const cameraRight = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
    const shoulderOffset = inVehicle ? 0.18 : 0.42;
    const origin = target.clone();
    origin.y += inInterior ? 0.12 : 0.18;
    const desired = origin.clone()
      .addScaledVector(direction, armLength)
      .addScaledVector(cameraRight, shoulderOffset);

    // Pull the spring arm toward the player before it can enter a wall or prop.
    const rayOffset = desired.clone().sub(origin);
    const rayLength = rayOffset.length();
    this.raycaster.set(origin, rayOffset.normalize());
    this.raycaster.near = 0.12;
    this.raycaster.far = rayLength;
    const roots = options.excludeRoots || [];
    const hits = this.raycaster.intersectObjects(this.scene.children, true);
    const obstruction = hits.find(hit =>
      hit.distance > 0.2 &&
      hit.distance < rayLength &&
      hit.object.isMesh &&
      hit.object.visible &&
      !this.isExcluded(hit.object, roots) &&
      !this.isTransparent(hit.object)
    );
    if (obstruction) {
      const minimumArm = inInterior ? 2.15 : 2.7;
      const safeLength = Math.max(minimumArm, obstruction.distance - 0.38);
      desired.copy(origin).addScaledVector(rayOffset.normalize(), safeLength);
    }

    if (options.moving && !inVehicle) {
      desired.y += Math.sin((options.time || 0) * (options.sprinting ? 11 : 8)) * 0.025;
    }

    this.lookHelper.position.copy(desired);
    this.lookHelper.lookAt(target);
    const baseFov = inInterior ? 58 : (inVehicle ? 63 : 61);
    const sprintBoost = options.sprinting && !inVehicle ? 3.2 : 0;
    const speedBoost = inVehicle
      ? THREE.MathUtils.clamp((options.speed || 0) * 0.12, 0, 5.5)
      : 0;
    return {
      position: desired,
      quaternion: this.lookHelper.quaternion.clone(),
      fov: baseFov + sprintBoost + speedBoost
    };
  }
}
