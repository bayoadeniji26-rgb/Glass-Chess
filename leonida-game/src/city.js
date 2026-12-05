const material = (THREE, color, roughness) => new THREE.MeshStandardMaterial({
  color: color,
  roughness: roughness === undefined ? 0.86 : roughness
});

function addBox(THREE, scene, width, height, depth, mat, x, y, z) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), mat);
  mesh.position.set(x, y, z);
  scene.add(mesh);
  return mesh;
}

function addPalm(THREE, scene, x, z, scale) {
  const group = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22 * scale, 0.34 * scale, 4.6 * scale, 7),
    material(THREE, 0x856447)
  );
  trunk.position.y = 2.3 * scale;
  group.add(trunk);

  const leavesMat = material(THREE, 0x287b58);
  for (let i = 0; i < 6; i++) {
    const leaf = new THREE.Mesh(
      new THREE.ConeGeometry(0.75 * scale, 4.7 * scale, 5),
      leavesMat
    );
    const angle = (Math.PI * 2 * i) / 6;
    leaf.position.set(Math.sin(angle) * 1.15 * scale, 4.4 * scale, Math.cos(angle) * 1.15 * scale);
    leaf.rotation.z = Math.cos(angle) * 0.82;
    leaf.rotation.x = Math.sin(angle) * 0.82;
    group.add(leaf);
  }

  group.position.set(x, 0, z);
  scene.add(group);
}

export function buildCity(THREE, scene, physics) {
  const blockers = [];
  const groundMat = material(THREE, 0x9aab8e);
  const roadMat = material(THREE, 0x343e45);
  const sidewalkMat = material(THREE, 0xc5bca9);
  const buildingPalette = [
    0xd6b9a2, 0xc9c8b4, 0xa7c1b8, 0xd6c9ad,
    0xc3aeb0, 0xb6c7cf, 0xe1c6a9, 0xb7aa98
  ].map(color => material(THREE, color));

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(190, 190), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.04;
  scene.add(ground);

  addBox(THREE, scene, 190, 0.12, 13, roadMat, 0, 0, 0);
  addBox(THREE, scene, 13, 0.12, 190, roadMat, 0, 0, 0);
  addBox(THREE, scene, 190, 0.09, 3, material(THREE, 0xe7d9a9), 0, 0.07, 0);
  addBox(THREE, scene, 3, 0.09, 190, material(THREE, 0xe7d9a9), 0, 0.07, 0);

  for (let i = -3; i <= 3; i++) {
    const laneX = i * 24;
    if (Math.abs(laneX) > 8) {
      addBox(THREE, scene, 9, 0.08, 190, roadMat, laneX, 0.005, 0);
    }
    const laneZ = i * 24;
    if (Math.abs(laneZ) > 8) {
      addBox(THREE, scene, 190, 0.08, 9, roadMat, 0, 0.005, laneZ);
    }
  }

  // Beach, water and a low marina pier make the coast visible from the starter district.
  addBox(THREE, scene, 12, 0.18, 190, material(THREE, 0xd8c39b), 55, -0.03, 0);
  const water = new THREE.Mesh(
    new THREE.PlaneGeometry(100, 190),
    new THREE.MeshStandardMaterial({
      color: 0x318f9f,
      roughness: 0.28,
      metalness: 0.08,
      transparent: true,
      opacity: 0.96
    })
  );
  water.rotation.x = -Math.PI / 2;
  water.position.set(112, -0.12, 0);
  scene.add(water);

  addBox(THREE, scene, 20, 0.55, 7, material(THREE, 0x95724e), 65, 0.28, 12);
  for (let z = 9; z <= 15; z += 3) {
    addBox(THREE, scene, 0.65, 1.1, 0.65, material(THREE, 0x77583d), 56, 0.55, z);
  }

  let seed = 51321;
  function random() {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  function building(x, z, width, depth, height, paletteIndex) {
    const mat = buildingPalette[paletteIndex % buildingPalette.length];
    addBox(THREE, scene, width, height, depth, mat, x, height / 2, z);
    addBox(THREE, scene, width + 0.5, 0.65, depth + 0.5, material(THREE, 0x87877d), x, height + 0.25, z);

    const glass = new THREE.MeshStandardMaterial({
      color: 0x6fa4ae,
      roughness: 0.3,
      metalness: 0.18,
      emissive: 0x13282b
    });
    const windows = new THREE.Group();
    const columns = Math.max(2, Math.min(5, Math.floor(width / 2.4)));
    const rows = Math.max(2, Math.min(7, Math.floor(height / 4.1)));
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < columns; col++) {
        const px = x - width / 2 + 1.2 + col * ((width - 2.4) / Math.max(1, columns - 1));
        const py = 2.2 + row * ((height - 3) / Math.max(1, rows - 1));
        addBox(THREE, windows, 0.72, 0.92, 0.08, glass, px - x, py, depth / 2 + 0.06);
      }
    }
    windows.position.set(x, 0, z);
    scene.add(windows);

    physics.addStaticBox(x, height / 2, z, width / 2, height / 2, depth / 2);
    blockers.push({ x: x, z: z, halfX: width / 2 + 1.1, halfZ: depth / 2 + 1.1 });
  }

  const vaultables = [];
  function lowWall(x, z, width, depth) {
    addBox(THREE, scene, width, 0.82, depth, material(THREE, 0x998b79), x, 0.41, z);
    physics.addStaticBox(x, 0.41, z, width / 2, 0.41, depth / 2);
    blockers.push({ x: x, z: z, halfX: width / 2, halfZ: depth / 2 });
    vaultables.push({ x: x, z: z, halfX: width / 2, halfZ: depth / 2 });
  }
  lowWall(17, 15, 4.2, 0.55);
  lowWall(-17, -15, 4.2, 0.55);
  lowWall(39, 12, 3.6, 0.55);

  const positions = [-54, -30, 30, 54];
  for (const x of positions) {
    for (const z of positions) {
      if (Math.abs(x) < 35 && Math.abs(z) < 35) continue;
      const width = 8 + random() * 4;
      const depth = 8 + random() * 4;
      const height = 7 + random() * 20;
      building(x, z, width, depth, height, Math.floor(random() * buildingPalette.length));
    }
  }

  for (let x = -72; x <= 48; x += 24) {
    addPalm(THREE, scene, x, -11, 0.78 + random() * 0.25);
    if (x % 48 === 0) addPalm(THREE, scene, x, 11, 0.72);
  }

  const lightMat = new THREE.MeshStandardMaterial({
    color: 0xe9c98b,
    emissive: 0x71512a,
    emissiveIntensity: 0.45
  });
  for (let x = -48; x <= 48; x += 24) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 5.5, 6), material(THREE, 0x47565b));
    pole.position.set(x, 2.75, -8);
    scene.add(pole);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), lightMat);
    lamp.position.set(x, 5.55, -8);
    scene.add(lamp);
  }

  return {
    blockers: blockers,
    vaultables: vaultables,
    waterStartX: 58,
    spawn: { x: -2, z: 4 }
  };
}
