function makeVehicle(THREE, scene) {
  const car = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0xc78a4f,
    roughness: 0.42,
    metalness: 0.18
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x41616b,
    roughness: 0.25,
    metalness: 0.18
  });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x252b30, roughness: 0.78 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.68, 4.15), bodyMat);
  body.position.y = 0.72;
  car.add(body);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.78, 2.0), glassMat);
  cabin.position.set(0, 1.37, 0.12);
  car.add(cabin);

  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.16, 0.9), bodyMat);
  hood.position.set(0, 1.05, -1.42);
  car.add(hood);

  const wheels = [];
  for (const side of [-1, 1]) {
    for (const z of [-1.32, 1.32]) {
      const wheel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.38, 0.38, 0.24, 14),
        darkMat
      );
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(side * 1.04, 0.45, z);
      car.add(wheel);
      wheels.push(wheel);
    }
  }

  const lightMat = new THREE.MeshBasicMaterial({ color: 0xffedc8 });
  for (const side of [-1, 1]) {
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.16, 0.08), lightMat);
    lamp.position.set(side * 0.62, 0.88, -2.1);
    car.add(lamp);
  }

  car.position.set(4, 0, 1);
  scene.add(car);
  return { root: car, wheels: wheels, speed: 0, yaw: 0 };
}

export class PlayerController {
  constructor(THREE, physics, scene, city, rig, animator, onMessage) {
    this.THREE = THREE;
    this.physics = physics;
    this.city = city;
    this.rig = rig;
    this.animator = animator;
    this.onMessage = onMessage || function () {};
    this.vehicle = makeVehicle(THREE, scene);
    this.inVehicle = false;
    this.speed = 0;
    this.waterStartX = city.waterStartX;
    this.isSwimming = false;
    this.body = new physics.CANNON.Body({
      mass: 68,
      position: new physics.CANNON.Vec3(city.spawn.x, 0.92, city.spawn.z),
      fixedRotation: true,
      linearDamping: 0.88,
      angularDamping: 1
    });
    this.body.addShape(new physics.CANNON.Box(new physics.CANNON.Vec3(0.34, 0.82, 0.32)));
    this.body.updateMassProperties();
    physics.world.addBody(this.body);
    this.body.sleepSpeedLimit = 0.1;
    this.body.sleepTimeLimit = 1.0;
    this.forward = new THREE.Vector3();
    this.right = new THREE.Vector3();
    this.move = new THREE.Vector3();
    this.rig.root.position.set(city.spawn.x, 0, city.spawn.z);
  }

  setCharacter(rig, animator) {
    this.rig.root.visible = false;
    this.rig = rig;
    this.animator = animator;
    this.rig.root.visible = !this.inVehicle;
    this.rig.root.position.set(this.body.position.x, 0, this.body.position.z);
  }

  jump() {
    if (this.inVehicle) return;
    if (this.isSwimming) {
      this.body.position.y = 0.98;
      this.body.velocity.y = 0;
      this.animator.play("swim", 0.55);
      return;
    }
    if (this.body.position.y < 1.08 && this.body.velocity.y < 1.0) {
      const yaw = this.rig.root.rotation.y;
      const forwardX = Math.sin(yaw);
      const forwardZ = -Math.cos(yaw);
      const targetX = this.body.position.x + forwardX * 1.35;
      const targetZ = this.body.position.z + forwardZ * 1.35;
      const wall = this.city.vaultables.find(item =>
        Math.abs(targetX - item.x) < item.halfX + 0.7 &&
        Math.abs(targetZ - item.z) < item.halfZ + 0.9
      );
      if (wall) {
        this.body.velocity.x = forwardX * 4.0;
        this.body.velocity.z = forwardZ * 4.0;
        this.body.velocity.y = 6.5;
        this.animator.play("vault", 0.72);
      } else {
        this.body.velocity.y = 5.1;
        this.animator.play("jump", 0.52);
      }
    }
  }

  interactVehicle() {
    if (this.inVehicle) {
      this.inVehicle = false;
      this.rig.root.visible = true;
      this.body.position.set(
        this.vehicle.root.position.x + 2.2,
        0.92,
        this.vehicle.root.position.z
      );
      this.body.velocity.set(0, 0, 0);
      this.onMessage("You stepped out of the sedan.");
      return;
    }

    const dx = this.body.position.x - this.vehicle.root.position.x;
    const dz = this.body.position.z - this.vehicle.root.position.z;
    if (Math.hypot(dx, dz) < 5.2 && Math.abs(this.vehicle.speed) < 1.5) {
      this.inVehicle = true;
      this.rig.root.visible = false;
      this.body.velocity.set(0, 0, 0);
      this.onMessage("Sedan ready. WASD to drive; E to step out.");
    } else {
      this.onMessage("Move closer to the parked sedan to enter it.");
    }
  }

  reset() {
    this.inVehicle = false;
    this.vehicle.speed = 0;
    this.vehicle.root.position.set(4, 0, 1);
    this.vehicle.root.rotation.y = 0;
    this.vehicle.yaw = 0;
    this.body.position.set(this.city.spawn.x, 0.92, this.city.spawn.z);
    this.body.velocity.set(0, 0, 0);
    this.rig.root.visible = true;
    this.rig.root.position.set(this.city.spawn.x, 0, this.city.spawn.z);
    this.onMessage("Returned to the Vice City starting point.");
  }

  isBlocked(x, z) {
    for (const block of this.city.blockers) {
      if (Math.abs(x - block.x) < block.halfX + 1.1 &&
          Math.abs(z - block.z) < block.halfZ + 1.1) return true;
    }
    return false;
  }

  updateVehicle(dt, keys) {
    const car = this.vehicle;
    if (keys.w || keys.arrowup) car.speed += 12 * dt;
    if (keys.s || keys.arrowdown) car.speed -= 10 * dt;
    if (!keys.w && !keys.arrowup && !keys.s && !keys.arrowdown) car.speed *= Math.pow(0.5, dt);
    if (keys[" "]) car.speed *= Math.pow(0.025, dt);
    car.speed = this.THREE.MathUtils.clamp(car.speed, -8, 28);

    const steer = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0);
    if (Math.abs(car.speed) > 0.4) car.yaw += steer * 1.6 * dt * Math.min(1, Math.abs(car.speed) / 5) * (car.speed < 0 ? -1 : 1);

    const nextX = car.root.position.x - Math.sin(car.yaw) * car.speed * dt;
    const nextZ = car.root.position.z - Math.cos(car.yaw) * car.speed * dt;
    if (!this.isBlocked(nextX, nextZ)) {
      car.root.position.x = nextX;
      car.root.position.z = nextZ;
    } else {
      car.speed *= -0.16;
      this.onMessage("Easy there — the sedan bumped a building.");
    }

    car.root.rotation.y = car.yaw;
    car.wheels.forEach(wheel => { wheel.rotation.x -= car.speed * dt * 1.7; });
  }

  updateOnFoot(dt, keys, cameraYaw) {
    this.isSwimming = this.body.position.x > this.waterStartX;
    this.forward.set(-Math.sin(cameraYaw), 0, -Math.cos(cameraYaw));
    this.right.set(Math.cos(cameraYaw), 0, -Math.sin(cameraYaw));
    this.move.set(0, 0, 0);

    if (keys.w || keys.arrowup) this.move.add(this.forward);
    if (keys.s || keys.arrowdown) this.move.sub(this.forward);
    if (keys.d || keys.arrowright) this.move.add(this.right);
    if (keys.a || keys.arrowleft) this.move.sub(this.right);
    if (this.move.lengthSq() > 0) this.move.normalize();

    const crouching = !!keys.c;
    const sprinting = !!keys.shift && !crouching && !this.isSwimming;
    const maxSpeed = this.isSwimming ? 2.0 : (crouching ? 1.45 : (sprinting ? 6.1 : 3.55));
    const targetX = this.move.x * maxSpeed;
    const targetZ = this.move.z * maxSpeed;
    const blend = Math.min(1, dt * 10);

    this.body.velocity.x += (targetX - this.body.velocity.x) * blend;
    this.body.velocity.z += (targetZ - this.body.velocity.z) * blend;

    if (this.isSwimming) {
      this.body.position.y = 0.94;
      this.body.velocity.y = 0;
    }

    if (this.move.lengthSq() > 0.001) {
      this.rig.root.rotation.y = Math.atan2(this.move.x, -this.move.z);
    }

    if (this.isSwimming) this.animator.locomotion("swim");
    else if (crouching) this.animator.locomotion("crouch");
    else if (this.move.lengthSq() > 0.01) this.animator.locomotion(sprinting ? "run" : "walk");
    else this.animator.locomotion("idle");

    this.physics.step(dt);
    this.rig.root.position.set(
      this.body.position.x,
      Math.max(0, this.body.position.y - 0.86),
      this.body.position.z
    );
    this.speed = Math.hypot(this.body.velocity.x, this.body.velocity.z);
  }

  update(dt, keys, cameraYaw) {
    if (this.inVehicle) this.updateVehicle(dt, keys);
    else this.updateOnFoot(dt, keys, cameraYaw);
    this.animator.update(dt);
  }

  getSpeedMph() {
    return this.inVehicle ? Math.round(Math.abs(this.vehicle.speed) * 2.237) :
      Math.round(this.speed * 2.237);
  }
}
