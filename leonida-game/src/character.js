const makeMaterial = (THREE, color, roughness) => new THREE.MeshStandardMaterial({
  color: color,
  roughness: roughness === undefined ? 0.78 : roughness
});

function makeMesh(THREE, geometry, material, x, y, z, parent) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

function makeArm(THREE, root, side, shirt, skin, bones) {
  const upper = new THREE.Group();
  upper.position.set(side * 0.43, 1.48, 0);
  root.add(upper);

  makeMesh(THREE, new THREE.CylinderGeometry(0.145, 0.17, 0.55, 8), shirt, 0, -0.28, 0, upper);
  const lower = new THREE.Group();
  lower.position.y = -0.55;
  upper.add(lower);
  makeMesh(THREE, new THREE.CylinderGeometry(0.105, 0.13, 0.49, 8), skin, 0, -0.25, 0, lower);
  makeMesh(THREE, new THREE.SphereGeometry(0.12, 8, 8), skin, 0, -0.52, 0, lower);
  bones[side < 0 ? "leftArm" : "rightArm"] = upper;
  bones[side < 0 ? "leftForearm" : "rightForearm"] = lower;
}

function makeLeg(THREE, root, side, pants, shoes, bones) {
  const hip = new THREE.Group();
  hip.position.set(side * 0.2, 1.02, 0);
  root.add(hip);
  makeMesh(THREE, new THREE.CylinderGeometry(0.16, 0.135, 0.52, 8), pants, 0, -0.27, 0, hip);

  const knee = new THREE.Group();
  knee.position.y = -0.53;
  hip.add(knee);
  makeMesh(THREE, new THREE.CylinderGeometry(0.12, 0.105, 0.48, 8), pants, 0, -0.24, 0, knee);
  makeMesh(THREE, new THREE.BoxGeometry(0.25, 0.13, 0.38), shoes, 0, -0.51, -0.08, knee);

  bones[side < 0 ? "leftLeg" : "rightLeg"] = hip;
  bones[side < 0 ? "leftKnee" : "rightKnee"] = knee;
}

export function createCharacter(THREE, config) {
  const root = new THREE.Group();
  root.name = config.name + " rig";

  const skin = makeMaterial(THREE, config.skinColor || 0x9f704f);
  const shirt = makeMaterial(THREE, config.shirtColor || 0x476d75);
  const pants = makeMaterial(THREE, config.pantsColor || 0x303a48);
  const shoes = makeMaterial(THREE, 0x242b31);
  const hair = makeMaterial(THREE, config.hairColor || 0x29221f);
  const belt = makeMaterial(THREE, 0x333b3c);
  const materials = [skin, shirt, pants, shoes, hair, belt];
  const bones = {};

  const pelvis = makeMesh(THREE, new THREE.BoxGeometry(0.53, 0.28, 0.32), pants, 0, 0.82, 0, root);
  bones.pelvis = pelvis;

  const torso = makeMesh(THREE, new THREE.BoxGeometry(0.75, 0.78, 0.38), shirt, 0, 1.32, 0, root);
  bones.torso = torso;
  makeMesh(THREE, new THREE.BoxGeometry(0.56, 0.08, 0.4), belt, 0, 0.99, 0, root);

  const neck = makeMesh(THREE, new THREE.CylinderGeometry(0.105, 0.12, 0.2, 8), skin, 0, 1.78, 0, root);
  bones.neck = neck;

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.87, 0);
  root.add(headPivot);
  makeMesh(THREE, new THREE.SphereGeometry(0.255, 12, 10), skin, 0, 0.11, 0, headPivot);
  const hairCap = makeMesh(THREE, new THREE.SphereGeometry(0.262, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), hair, 0, 0.18, 0.015, headPivot);
  hairCap.scale.set(1.02, 0.82, 1.02);

  // Small facial markers are deliberately stylized; this is an original low-poly placeholder rig.
  const eyeMat = makeMaterial(THREE, 0x241d1b);
  makeMesh(THREE, new THREE.SphereGeometry(0.025, 6, 6), eyeMat, -0.085, 0.13, -0.224, headPivot);
  makeMesh(THREE, new THREE.SphereGeometry(0.025, 6, 6), eyeMat, 0.085, 0.13, -0.224, headPivot);
  const leftBrow = makeMesh(THREE, new THREE.BoxGeometry(0.085, 0.018, 0.025), eyeMat, -0.085, 0.205, -0.225, headPivot);
  const rightBrow = makeMesh(THREE, new THREE.BoxGeometry(0.085, 0.018, 0.025), eyeMat, 0.085, 0.205, -0.225, headPivot);
  const mouth = makeMesh(THREE, new THREE.BoxGeometry(0.09, 0.018, 0.025), eyeMat, 0, 0.035, -0.245, headPivot);
  bones.head = headPivot;

  makeArm(THREE, root, -1, shirt, skin, bones);
  makeArm(THREE, root, 1, shirt, skin, bones);
  makeLeg(THREE, root, -1, pants, shoes, bones);
  makeLeg(THREE, root, 1, pants, shoes, bones);

  const layerTags = config.layers || ["shirt", "trousers", "shoes", "hair"];
  const rig = {
    root: root,
    bones: bones,
    materials: materials,
    name: config.name,
    layerTags: layerTags,
    stats: config.stats || { stamina: 75, mobility: 72, focus: 80 },
    bio: config.bio || "A resident of Leonida, finding a new direction in Vice City.",
    expression: "neutral",
    setExpression: function (expression) {
      this.expression = expression;
      leftBrow.rotation.z = expression === "focused" ? 0.16 : (expression === "curious" ? -0.10 : 0);
      rightBrow.rotation.z = expression === "focused" ? -0.16 : (expression === "curious" ? 0.10 : 0);
      mouth.rotation.z = expression === "cheerful" ? 0.13 : (expression === "curious" ? -0.04 : 0);
      mouth.scale.x = expression === "cheerful" ? 1.12 : 1;
    }
  };
  rig.setExpression("neutral");

  return rig;
}

export class MicroAnimationController {
  constructor(rig) {
    this.rig = rig;
    this.state = "idle";
    this.actionTime = 0;
    this.actionDuration = 0;
    this.clock = 0;
  }

  setRig(rig) {
    this.rig = rig;
    this.state = "idle";
    this.actionTime = 0;
  }

  locomotion(state) {
    if (this.actionTime <= 0) this.state = state;
  }

  play(state, duration) {
    this.state = state;
    this.actionDuration = duration || 0.85;
    this.actionTime = this.actionDuration;
  }

  update(dt) {
    const b = this.rig.bones;
    this.clock += dt;
    if (this.actionTime > 0) {
      this.actionTime -= dt;
      if (this.actionTime <= 0) this.state = "idle";
    }

    const wave = Math.sin(this.clock * 7);
    const leftArm = b.leftArm;
    const rightArm = b.rightArm;
    const leftLeg = b.leftLeg;
    const rightLeg = b.rightLeg;
    const leftKnee = b.leftKnee;
    const rightKnee = b.rightKnee;

    [leftArm, rightArm, leftLeg, rightLeg, leftKnee, rightKnee].forEach(part => {
      part.rotation.set(0, 0, 0);
    });
    b.torso.position.y = 1.32;
    b.head.rotation.set(0, 0, 0);
    b.pelvis.position.y = 0.82;

    if (this.state === "walk" || this.state === "run") {
      const speed = this.state === "run" ? 13 : 8;
      const amount = this.state === "run" ? 0.78 : 0.48;
      const swing = Math.sin(this.clock * speed) * amount;
      leftLeg.rotation.x = swing;
      rightLeg.rotation.x = -swing;
      leftArm.rotation.x = -swing * 0.72;
      rightArm.rotation.x = swing * 0.72;
      leftKnee.rotation.x = Math.max(0, -swing) * 0.55;
      rightKnee.rotation.x = Math.max(0, swing) * 0.55;
      b.torso.position.y += Math.abs(wave) * 0.035;
    } else if (this.state === "crouch") {
      b.pelvis.position.y = 0.55;
      b.torso.position.y = 1.02;
      b.leftLeg.rotation.x = -0.85;
      b.rightLeg.rotation.x = -0.85;
      leftArm.rotation.x = -0.3;
      rightArm.rotation.x = -0.3;
    } else if (this.state === "jump" || this.state === "vault") {
      leftArm.rotation.x = -1.8;
      rightArm.rotation.x = -1.8;
      leftLeg.rotation.x = 0.65;
      rightLeg.rotation.x = -0.55;
      b.head.rotation.x = -0.12;
    } else if (this.state === "swim") {
      leftArm.rotation.x = Math.sin(this.clock * 5) * 0.75 - 0.5;
      rightArm.rotation.x = Math.sin(this.clock * 5 + Math.PI) * 0.75 - 0.5;
      leftLeg.rotation.x = Math.sin(this.clock * 6) * 0.38;
      rightLeg.rotation.x = -leftLeg.rotation.x;
      b.torso.rotation.x = -0.15;
    } else if (this.state === "phone") {
      rightArm.rotation.x = -2.15;
      rightArm.rotation.z = -0.18;
      b.head.rotation.x = 0.22;
    } else if (this.state === "pickup" || this.state === "repair") {
      b.pelvis.position.y = 0.66;
      b.torso.rotation.x = 0.42;
      rightArm.rotation.x = -1.05;
      leftArm.rotation.x = -0.7;
      b.head.rotation.x = 0.28;
    } else if (this.state === "sit") {
      b.pelvis.position.y = 0.52;
      b.torso.position.y = 1.02;
      leftLeg.rotation.x = -1.25;
      rightLeg.rotation.x = -1.25;
      leftKnee.rotation.x = 1.1;
      rightKnee.rotation.x = 1.1;
      leftArm.rotation.x = -0.22;
      rightArm.rotation.x = -0.22;
    } else if (this.state === "wave") {
      rightArm.rotation.x = -2.45;
      rightArm.rotation.z = Math.sin(this.clock * 12) * 0.32;
      b.head.rotation.z = 0.04;
    } else {
      b.torso.position.y += Math.sin(this.clock * 2.1) * 0.018;
      b.head.rotation.y = Math.sin(this.clock * 0.8) * 0.035;
      leftArm.rotation.x = Math.sin(this.clock * 1.7) * 0.025;
      rightArm.rotation.x = -leftArm.rotation.x;
    }

    b.leftForearm.rotation.x = this.state === "phone" ? -0.65 : 0;
    b.rightForearm.rotation.x = this.state === "phone" ? -0.8 : 0;
  }
}

export function setRigWireframe(rig, enabled) {
  rig.materials.forEach(mat => {
    mat.wireframe = enabled;
    mat.needsUpdate = true;
  });
}
