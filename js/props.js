const CafeModels = {
  TIER_TABLE_COLORS: [0xdbeafe, 0x334155, 0x1e1b4b, 0x3b0764, 0x111827, 0x422006],
  TIER_CHAIR_COLORS: [0x2596ff, 0x06d6a0, 0xff2e97, 0xa855f7, 0xff4757, 0xfacc15],
  TIER_GEAR_COLORS: [0x94a3b8, 0x38bdf8, 0x22ff88, 0xff2e97, 0xc084fc, 0xfacc15],
  TIER_RIG_COLORS: [0x1f2937, 0x1e293b, 0x312e81, 0x581c87, 0x0f172a, 0x713f12],

  box(w, h, d, mat, x = 0, y = 0, z = 0, shadow = false) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    if (shadow) m.castShadow = true;
    m.receiveShadow = true;
    return m;
  },

  std(color, roughness = 0.6, metalness = 0) {
    return new THREE.MeshStandardMaterial({ color, roughness, metalness });
  },

  basic(color) {
    return new THREE.MeshBasicMaterial({ color });
  },

  buildEnvironment(scene) {
    const env = new THREE.Group();
    const groundMat = this.std(0x1a2238, 0.9);
    const grassMat = this.std(0x1e5631, 0.85);

    // Massive ground plaza covering all 4 expandable zones
    env.add(this.box(46, 0.5, 42, groundMat, 3.2, -0.58, -3.0));
    env.add(this.box(26, 0.12, 26, grassMat, 3.2, -0.32, -3.5));

    const walkMat = this.std(0x64748b, 0.8);
    env.add(this.box(26, 0.14, 2.3, walkMat, 3.2, -0.26, 7.25));
    env.add(this.box(2.1, 0.14, 24, walkMat, 13.4, -0.26, -3.4));
    env.add(this.box(46, 0.08, 3.8, this.std(0x1e2433, 0.9), 3.2, -0.32, 10.3));

    const stripeMat = this.basic(0xfacc15);
    for (let sx = -15; sx <= 21; sx += 2.6) {
      env.add(this.box(1.3, 0.02, 0.14, stripeMat, sx, -0.27, 10.3));
    }

    this.addStreetLamp(env, -4.2, 7.7);
    this.addStreetLamp(env, 12.2, 7.7);

    // Outdoor Neon Sign Pylon
    const pylon = new THREE.Group();
    pylon.add(this.box(0.55, 2.7, 0.35, this.std(0x0f172a, 0.4), 0, 1.35, 0, true));
    [
      [2.35, 0x00f0ff],
      [1.95, 0xff2e97],
      [1.55, 0x22ff88]
    ].forEach(([y, c]) => pylon.add(this.box(0.42, 0.12, 0.39, this.basic(c), 0, y, 0)));
    pylon.position.set(2.2, -0.2, 7.4);
    env.add(pylon);

    [
      [14.2, -12.5],
      [14.2, -5.0],
      [14.2, 2.5],
      [-7.2, 6.8],
      [-7.2, -2.5],
      [-7.2, -11.5]
    ].forEach(([tx, tz]) => this.addOutdoorTree(env, tx, tz));

    scene.add(env);
    return { env, themeMats: { ground: groundMat, grass: grassMat } };
  },

  addStreetLamp(parent, x, z) {
    const lamp = new THREE.Group();
    const poleMat = this.std(0x334155, 0.5, 0.5);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 3.6, 8), poleMat);
    pole.position.y = 1.8;
    pole.castShadow = true;
    lamp.add(pole);
    lamp.add(this.box(0.1, 0.1, 0.85, poleMat, 0, 3.55, 0.35));
    lamp.add(this.box(0.28, 0.12, 0.42, this.basic(0xfff3b0), 0, 3.45, 0.65));
    lamp.position.set(x, -0.2, z);
    parent.add(lamp);
  },

  addOutdoorTree(parent, x, z) {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.9, 8), this.std(0x7c4a2d, 0.9));
    trunk.position.y = 0.45;
    trunk.castShadow = true;
    g.add(trunk);

    const leafMat = this.std(0x22c55e, 0.7);
    const t1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.65, 0), leafMat);
    t1.position.y = 1.25;
    t1.castShadow = true;
    g.add(t1);
    const t2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45, 0), leafMat);
    t2.position.set(0.25, 1.65, 0.1);
    g.add(t2);

    g.position.set(x, -0.2, z);
    parent.add(g);
  },

  buildCafeShell(scene) {
    const neonMats = [];
    scene.add(this.box(11.4, 0.6, 12.2, this.std(0x1e253e, 0.7), 0, -0.31, 0));

    const floorA = this.std(0x354063, 0.62);
    const floorB = this.std(0x2b3452, 0.62);
    const tileGeo = new THREE.BoxGeometry(1.06, 0.04, 1.06);
    for (let ix = -5; ix <= 4; ix++) {
      for (let iz = -5; iz <= 5; iz++) {
        const tile = new THREE.Mesh(tileGeo, (ix + iz) % 2 === 0 ? floorA : floorB);
        tile.position.set(ix * 1.08 + 0.54, 0, iz * 1.08);
        tile.receiveShadow = true;
        scene.add(tile);
      }
    }

    const carpetMat = this.std(0x232c4d, 0.85);
    scene.add(this.box(2.1, 0.05, 6.2, carpetMat, 0.1, 0.01, -0.2));

    const stripMat = this.basic(0x00f0ff);
    neonMats.push({ mat: stripMat, role: "neon1", baseHex: 0x00f0ff, offset: 0.0 });
    scene.add(this.box(0.06, 0.055, 6.2, stripMat, -1.08, 0.015, -0.2));
    scene.add(this.box(0.06, 0.055, 6.2, stripMat, 1.28, 0.015, -0.2));

    const wallMat = this.std(0x242d4a, 0.6);
    const trimMat = this.std(0x3b4875, 0.5);
    const boardMat = this.std(0x151b2e);

    // Permanent Left Wall for Zone 1
    scene.add(this.box(0.35, 3.2, 12.2, wallMat, -5.55, 1.6, 0));
    scene.add(this.box(0.08, 0.22, 11.8, boardMat, -5.35, 0.11, 0));
    scene.add(this.box(0.42, 0.14, 12.3, trimMat, -5.55, 3.25, 0));

    const leftNeonMat = this.basic(0xff2e97);
    neonMats.push({ mat: leftNeonMat, role: "neon2", baseHex: 0xff2e97, offset: 0.5 });
    scene.add(this.box(0.08, 0.09, 11.6, leftNeonMat, -5.34, 2.95, 0));

    this.addWallPoster(scene, -5.35, 1.85, -0.3, Math.PI / 2, 0x22ff88, 0x0f766e);
    this.addWallPoster(scene, -5.35, 1.85, 1.9, Math.PI / 2, 0xfacc15, 0xb91c1c);

    // Removable Back Wall (automatically opens when Zone 3 unlocks!)
    const backWallGroup = new THREE.Group();
    backWallGroup.add(this.box(11.4, 3.2, 0.35, wallMat, 0, 1.6, -5.85));
    backWallGroup.add(this.box(11.1, 0.22, 0.08, boardMat, 0, 0.11, -5.65));
    backWallGroup.add(this.box(11.5, 0.14, 0.42, trimMat, 0, 3.25, -5.85));

    const backNeonMat = this.basic(0x00f0ff);
    neonMats.push({ mat: backNeonMat, role: "neon1", baseHex: 0x00f0ff, offset: 0.25 });
    backWallGroup.add(this.box(11.0, 0.09, 0.08, backNeonMat, 0, 2.95, -5.64));
    this.addWallPoster(backWallGroup, -2.9, 1.85, -5.65, 0, 0xff2e97, 0x1d4ed8);
    this.addWallPoster(backWallGroup, 3.1, 1.85, -5.65, 0, 0x00f0ff, 0x7e22ce);
    scene.add(backWallGroup);

    this.addEntranceDoorway(scene, GAME_CONFIG.DOOR.x, 5.95);
    scene.add(this.box(1.75, 0.06, 1.05, this.std(0x16c768, 0.7), GAME_CONFIG.DOOR.x, 0.02, GAME_CONFIG.DOOR.z));

    this.addTrashBin(scene, -3.15, 3.7);
    this.addPlant(scene, 4.8, -4.8);
    this.addPlant(scene, -4.6, 5.1);

    return {
      neonMats,
      backWallGroup,
      themeMats: { floorA, floorB, carpet: carpetMat, wall: wallMat, trim: trimMat }
    };
  },

  buildLockedPlot(expId, cx, cz, w, d, interactables) {
    const lockedGroup = new THREE.Group();
    const padMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.24, roughness: 0.7 });
    lockedGroup.add(this.box(w, 0.1, d, padMat, cx, -0.18, cz));
    lockedGroup.add(this.box(w + 0.1, 0.06, d + 0.1, new THREE.MeshBasicMaterial({ color: 0xfacc15, wireframe: true }), cx, -0.12, cz));

    const coneMat = this.std(0xff6b00, 0.4);
    const cbMat = this.std(0x1e293b);
    const hw = w / 2 - 0.65;
    const hd = d / 2 - 0.65;
    [
      [cx - hw, cz - hd],
      [cx + hw, cz - hd],
      [cx - hw, cz + hd],
      [cx + hw, cz + hd]
    ].forEach(([x, z]) => {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.65, 10), coneMat);
      cone.position.set(x, 0.15, z);
      cone.castShadow = true;
      lockedGroup.add(cone);
      lockedGroup.add(this.box(0.54, 0.08, 0.54, cbMat, x, -0.15, z));
    });

    const hit = this.box(w + 0.2, 2.5, d + 0.2, new THREE.MeshBasicMaterial({ visible: false }), cx, 1.0, cz);
    hit.userData = { type: "expand", id: expId };
    lockedGroup.add(hit);
    interactables.push(hit);
    return lockedGroup;
  },

  buildZone2(scene, interactables, wallMat, trimMat) {
    const lockedGroup = this.buildLockedPlot("zone2", 8.85, 0, 6.3, 11.8, interactables);
    const unlockedGroup = new THREE.Group();
    const neonMats = [];

    unlockedGroup.add(this.box(6.7, 0.6, 12.2, this.std(0x1e253e, 0.7), 9.0, -0.31, 0));
    const z2A = this.std(0x3b2f63, 0.6);
    const z2B = this.std(0x2d244d, 0.6);
    const tileGeo = new THREE.BoxGeometry(1.06, 0.04, 1.06);
    for (let ix = 5; ix <= 10; ix++) {
      for (let iz = -5; iz <= 5; iz++) {
        const tile = new THREE.Mesh(tileGeo, (ix + iz) % 2 === 0 ? z2A : z2B);
        tile.position.set(ix * 1.08 + 0.54, 0, iz * 1.08);
        tile.receiveShadow = true;
        unlockedGroup.add(tile);
      }
    }

    const divMat = this.basic(0xfacc15);
    neonMats.push({ mat: divMat, role: "neonZ2", baseHex: 0xfacc15, offset: 0.7 });
    unlockedGroup.add(this.box(0.14, 0.06, 11.6, divMat, 5.45, 0.02, 0));

    // Removable Zone 2 Back Wall (opens seamlessly when Zone 4 unlocks!)
    const backWallGroup = new THREE.Group();
    const backNeon2Mat = this.basic(0xfacc15);
    neonMats.push({ mat: backNeon2Mat, role: "neonZ2", baseHex: 0xfacc15, offset: 0.85 });
    backWallGroup.add(this.box(6.7, 3.2, 0.35, wallMat, 9.0, 1.6, -5.85));
    backWallGroup.add(this.box(6.8, 0.14, 0.42, trimMat, 9.0, 3.25, -5.85));
    backWallGroup.add(this.box(6.4, 0.09, 0.08, backNeon2Mat, 9.0, 2.95, -5.64));
    this.addWallPoster(backWallGroup, 8.4, 1.9, -5.65, 0, 0xfacc15, 0x9333ea);
    unlockedGroup.add(backWallGroup);

    this.addPlant(unlockedGroup, 11.6, -4.8);
    this.addPlant(unlockedGroup, 11.6, 4.9);

    scene.add(lockedGroup);
    scene.add(unlockedGroup);
    return { lockedGroup, unlockedGroup, backWallGroup, neonMats, themeMats: { z2A, z2B } };
  },

  // MEGA UPDATE: Zone 3 (Back-Left Mega Tournament Hall — +6 Setups)
  buildZone3(scene, interactables, wallMat, trimMat, floorA, floorB) {
    const lockedGroup = this.buildLockedPlot("zone3", 0.0, -9.85, 10.9, 7.2, interactables);
    const unlockedGroup = new THREE.Group();
    const neonMats = [];

    unlockedGroup.add(this.box(11.4, 0.6, 7.9, this.std(0x1e253e, 0.7), 0, -0.31, -9.85));
    const tileGeo = new THREE.BoxGeometry(1.06, 0.04, 1.06);
    for (let ix = -5; ix <= 4; ix++) {
      for (let iz = -12; iz <= -6; iz++) {
        const tile = new THREE.Mesh(tileGeo, (ix + iz) % 2 === 0 ? floorA : floorB);
        tile.position.set(ix * 1.08 + 0.54, 0, iz * 1.08);
        tile.receiveShadow = true;
        unlockedGroup.add(tile);
      }
    }

    // Glowing archway floor strip between Zone 1 and Zone 3
    const stripMat = this.basic(0x00f0ff);
    neonMats.push({ mat: stripMat, role: "neon1", baseHex: 0x00f0ff, offset: 0.35 });
    unlockedGroup.add(this.box(10.8, 0.06, 0.14, stripMat, 0, 0.02, -5.9));

    // Extended Left Wall & New Back Wall at z = -13.65
    const boardMat = this.std(0x151b2e);
    unlockedGroup.add(this.box(0.35, 3.2, 7.9, wallMat, -5.55, 1.6, -9.85));
    unlockedGroup.add(this.box(0.42, 0.14, 8.0, trimMat, -5.55, 3.25, -9.85));
    unlockedGroup.add(this.box(0.08, 0.22, 7.6, boardMat, -5.35, 0.11, -9.85));

    unlockedGroup.add(this.box(11.4, 3.2, 0.35, wallMat, 0, 1.6, -13.65));
    unlockedGroup.add(this.box(11.5, 0.14, 0.42, trimMat, 0, 3.25, -13.65));
    unlockedGroup.add(this.box(11.1, 0.22, 0.08, boardMat, 0, 0.11, -13.45));

    const leftNeon3 = this.basic(0xff2e97);
    const backNeon3 = this.basic(0x00f0ff);
    neonMats.push({ mat: leftNeon3, role: "neon2", baseHex: 0xff2e97, offset: 0.6 });
    neonMats.push({ mat: backNeon3, role: "neon1", baseHex: 0x00f0ff, offset: 0.15 });
    unlockedGroup.add(this.box(0.08, 0.09, 7.5, leftNeon3, -5.34, 2.95, -9.85));
    unlockedGroup.add(this.box(11.0, 0.09, 0.08, backNeon3, 0, 2.95, -13.44));

    this.addWallPoster(unlockedGroup, -2.8, 1.85, -13.45, 0, 0x00f0ff, 0x1d4ed8);
    this.addWallPoster(unlockedGroup, 3.0, 1.85, -13.45, 0, 0xff2e97, 0x9333ea);
    this.addWallPoster(unlockedGroup, -5.35, 1.85, -10.5, Math.PI / 2, 0x22ff88, 0x0f766e);
    this.addPlant(unlockedGroup, -4.6, -12.6);
    this.addPlant(unlockedGroup, 4.8, -12.6);

    scene.add(lockedGroup);
    scene.add(unlockedGroup);
    return { lockedGroup, unlockedGroup, neonMats };
  },

  // MEGA UPDATE: Zone 4 (Back-Right VIP Esports Stadium — +4 Ultra Setups)
  buildZone4(scene, interactables, wallMat, trimMat, z2A, z2B) {
    const lockedGroup = this.buildLockedPlot("zone4", 8.85, -9.85, 6.3, 7.2, interactables);
    const unlockedGroup = new THREE.Group();
    const neonMats = [];

    unlockedGroup.add(this.box(6.7, 0.6, 7.9, this.std(0x1e253e, 0.7), 9.0, -0.31, -9.85));
    const tileGeo = new THREE.BoxGeometry(1.06, 0.04, 1.06);
    for (let ix = 5; ix <= 10; ix++) {
      for (let iz = -12; iz <= -6; iz++) {
        const tile = new THREE.Mesh(tileGeo, (ix + iz) % 2 === 0 ? z2A : z2B);
        tile.position.set(ix * 1.08 + 0.54, 0, iz * 1.08);
        tile.receiveShadow = true;
        unlockedGroup.add(tile);
      }
    }

    const goldMat = this.basic(0xfacc15);
    neonMats.push({ mat: goldMat, role: "neonZ2", baseHex: 0xfacc15, offset: 0.9 });
    unlockedGroup.add(this.box(0.14, 0.06, 7.6, goldMat, 5.45, 0.02, -9.85));
    unlockedGroup.add(this.box(6.4, 0.06, 0.14, goldMat, 8.85, 0.02, -5.9));

    unlockedGroup.add(this.box(6.7, 3.2, 0.35, wallMat, 9.0, 1.6, -13.65));
    unlockedGroup.add(this.box(6.8, 0.14, 0.42, trimMat, 9.0, 3.25, -13.65));
    unlockedGroup.add(this.box(6.4, 0.09, 0.08, goldMat, 9.0, 2.95, -13.44));

    this.addWallPoster(unlockedGroup, 8.6, 1.9, -13.45, 0, 0xfacc15, 0xb91c1c);
    this.addPlant(unlockedGroup, 11.6, -12.6);

    scene.add(lockedGroup);
    scene.add(unlockedGroup);
    return { lockedGroup, unlockedGroup, neonMats };
  },

  buildSnackBar(scene, interactables) {
    const sb = GAME_CONFIG.SNACK_BAR;
    const root = new THREE.Group();
    root.position.set(sb.x, 0, sb.z);

    const lockedGroup = new THREE.Group();
    const padMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.35, roughness: 0.5 });
    lockedGroup.add(this.box(1.3, 0.08, 2.1, padMat, 0, 0.04, 0));
    lockedGroup.add(this.box(1.38, 0.05, 2.18, new THREE.MeshBasicMaterial({ color: 0xfacc15, wireframe: true }), 0, 0.05, 0));
    root.add(lockedGroup);

    const unlockedGroup = new THREE.Group();
    unlockedGroup.add(this.box(0.95, 0.9, 2.05, this.std(0x78350f, 0.6), 0, 0.45, 0, true));
    unlockedGroup.add(this.box(1.06, 0.09, 2.15, this.std(0xfef3c7, 0.35), 0, 0.94, 0, true));
    unlockedGroup.add(this.box(0.05, 0.08, 1.9, this.basic(0xfacc15), -0.48, 0.58, 0));

    unlockedGroup.add(this.box(0.42, 0.48, 0.52, this.std(0xef4444, 0.25, 0.45), 0.08, 1.22, -0.55, true));
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.05, 0.14, 8), this.std(0xffffff));
    cup.position.set(-0.22, 1.05, -0.55);
    unlockedGroup.add(cup);

    const glassMat = new THREE.MeshStandardMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.45, roughness: 0.1 });
    unlockedGroup.add(this.box(0.55, 0.42, 0.85, glassMat, -0.08, 1.2, 0.45));
    [0xff2e97, 0xfacc15, 0x38bdf8].forEach((cHex, i) => {
      const d = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.035, 6, 12), this.std(cHex));
      d.rotation.x = Math.PI / 2;
      d.position.set(-0.08, 1.05, 0.22 + i * 0.23);
      unlockedGroup.add(d);
    });

    const barista = this.buildCharacter(0xf59e0b, true, false);
    barista.position.set(0.7, 0, 0);
    barista.rotation.y = -Math.PI / 2;
    unlockedGroup.add(barista);
    root.add(unlockedGroup);

    const hitBox = this.box(1.7, 2.2, 2.3, new THREE.MeshBasicMaterial({ visible: false }), 0, 1.0, 0);
    hitBox.userData = { type: "snackbar" };
    root.add(hitBox);
    interactables.push(hitBox);

    scene.add(root);
    return { lockedGroup, unlockedGroup };
  },

  addWallPoster(parent, x, y, z, rotY, borderHex, artHex) {
    const g = new THREE.Group();
    g.add(this.box(1.25, 0.9, 0.05, this.basic(borderHex)));
    g.add(this.box(1.12, 0.76, 0.06, this.std(artHex, 0.4)));
    g.add(this.box(0.45, 0.28, 0.07, this.basic(0xffffff)));
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    parent.add(g);
  },

  addEntranceDoorway(scene, x, z) {
    const g = new THREE.Group();
    const frameMat = this.std(0x1e293b, 0.4, 0.4);
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.35, roughness: 0.1 });
    g.add(this.box(0.16, 2.4, 0.18, frameMat, -1.05, 1.2, 0, true));
    g.add(this.box(0.16, 2.4, 0.18, frameMat, 1.05, 1.2, 0, true));
    g.add(this.box(2.3, 0.24, 0.24, frameMat, 0, 2.45, 0, true));
    g.add(this.box(1.2, 0.14, 0.08, this.basic(0x22ff88), 0, 2.68, 0.1));
    g.add(this.box(0.36, 2.25, 0.05, glassMat, -0.78, 1.15, 0));
    g.add(this.box(0.36, 2.25, 0.05, glassMat, 0.78, 1.15, 0));
    g.position.set(x, 0, z);
    scene.add(g);
  },

  addTrashBin(scene, x, z) {
    const g = new THREE.Group();
    const bin = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.19, 0.56, 10), this.std(0x475569, 0.5));
    bin.position.y = 0.28;
    bin.castShadow = true;
    g.add(bin);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.03, 8, 14), this.std(0x0f172a));
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.56;
    g.add(rim);
    g.position.set(x, 0, z);
    scene.add(g);
  },

  addPlant(parent, x, z) {
    const g = new THREE.Group();
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.45, 10), this.std(0xe07a5f, 0.7));
    pot.position.y = 0.22;
    pot.castShadow = true;
    g.add(pot);
    const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45, 0), this.std(0x22c55e, 0.6));
    bush.position.y = 0.72;
    bush.castShadow = true;
    g.add(bush);
    g.position.set(x, 0, z);
    parent.add(g);
  },

  buildCounter(scene, interactables) {
    const c = GAME_CONFIG.COUNTER;
    const g = new THREE.Group();
    g.add(this.box(2.5, 0.92, 0.95, this.std(0xf1f5f9, 0.4), 0, 0.46, 0, true));
    g.add(this.box(2.6, 0.08, 1.05, this.std(0x1e293b, 0.4), 0, 0.95, 0, true));
    g.add(this.box(2.3, 0.09, 0.05, this.basic(0x22ff88), 0, 0.55, 0.48));
    g.add(this.box(0.1, 0.2, 0.1, this.std(0x0f172a), 0.45, 1.06, -0.05));
    g.add(this.box(0.58, 0.4, 0.08, this.std(0x0f172a), 0.45, 1.28, -0.05, true));
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.3), this.basic(0x38bdf8));
    scr.position.set(0.45, 1.28, 0.0);
    g.add(scr);
    g.add(this.box(0.55, 0.22, 0.42, this.std(0x334155), -0.55, 1.09, 0, true));
    g.add(this.box(0.42, 0.04, 0.16, this.std(0x0f172a), 0.45, 1.01, -0.28));

    const hitBox = this.box(3.2, 2.2, 2.5, new THREE.MeshBasicMaterial({ visible: false }), 0.2, 1.0, 0.65);
    hitBox.userData = { type: "counter" };
    g.add(hitBox);
    interactables.push(hitBox);

    g.position.set(c.x, 0, c.z);
    scene.add(g);
  },

  buildStationMeshes(cfg) {
    const u = new THREE.Group();
    const refs = {
      tableMat: null,
      chairMat: null,
      gearMat: null,
      rigMat: null,
      screenMat: null,
      rgbStripMat: null,
      deskTrimMesh: null,
      extraMonitorGroup: null
    };

    if (cfg.type === "pc" || cfg.type === "rgb" || cfg.type === "streamer" || cfg.type === "esports") {
      const isPro = cfg.type !== "pc";
      const darkMat = this.std(0x0f172a, 0.4);

      refs.tableMat = this.std(0xf8fafc, 0.38);
      u.add(this.box(1.95, 0.1, 0.96, refs.tableMat, 0, 0.74, -0.2, true));
      u.add(this.box(0.08, 0.72, 0.84, darkMat, -0.88, 0.36, -0.2, true));
      u.add(this.box(0.08, 0.72, 0.84, darkMat, 0.88, 0.36, -0.2, true));
      u.add(this.box(0.98, 0.02, 0.38, darkMat, -0.12, 0.8, 0.02));

      refs.gearMat = this.basic(cfg.color);
      u.add(this.box(0.5, 0.04, 0.18, refs.gearMat, -0.22, 0.82, 0.03));
      u.add(this.box(0.1, 0.04, 0.15, refs.gearMat, 0.22, 0.82, 0.04));

      refs.screenMat = this.basic(cfg.color);
      const mainX = isPro ? -0.42 : -0.14;
      u.add(this.box(0.08, 0.2, 0.08, darkMat, mainX, 0.88, -0.4));
      u.add(this.box(0.64, 0.44, 0.06, darkMat, mainX, 1.15, -0.38, true));
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.36), refs.screenMat);
      scr.position.set(mainX, 1.15, -0.34);
      u.add(scr);

      const exMon = new THREE.Group();
      const exX = isPro ? 0.24 : 0.32;
      exMon.add(this.box(0.08, 0.2, 0.08, darkMat, exX, 0.88, -0.4));
      const exBez = this.box(0.54, 0.4, 0.06, darkMat, exX, 1.13, -0.38, true);
      exBez.rotation.y = -0.22;
      exMon.add(exBez);
      const exScr = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.32), refs.screenMat);
      exScr.position.set(exX - 0.01, 1.13, -0.34);
      exScr.rotation.y = -0.22;
      exMon.add(exScr);
      u.add(exMon);
      refs.extraMonitorGroup = isPro ? null : exMon;

      refs.rigMat = this.std(0x111827, 0.25);
      u.add(this.box(0.28, 0.56, 0.48, refs.rigMat, 0.76, 1.07, -0.22, true));

      refs.rgbStripMat = this.basic(cfg.color);
      [0.92, 1.08, 1.24].forEach((fy) => {
        const fan = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 10), refs.rgbStripMat);
        fan.rotation.x = Math.PI / 2;
        fan.position.set(0.76, fy, 0.03);
        u.add(fan);
      });

      refs.deskTrimMesh = this.box(1.96, 0.06, 0.05, refs.rgbStripMat, 0, 0.76, 0.29);
      u.add(refs.deskTrimMesh);

      if (cfg.type === "streamer") {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.72, 6), darkMat);
        pole.position.set(-0.78, 1.15, -0.45);
        u.add(pole);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.035, 8, 20), this.basic(0xffffff));
        ring.position.set(-0.78, 1.62, -0.45);
        u.add(ring);
      }

      if (cfg.type === "esports") {
        u.add(this.box(2.35, 0.08, 2.35, this.std(0x1e1b4b), 0, 0.04, 0.35));
        u.add(this.box(2.2, 0.1, 0.1, this.basic(0xfacc15), 0, 2.05, -0.58));
        u.add(this.box(0.12, 2.05, 0.12, darkMat, -1.05, 1.02, -0.58, true));
        u.add(this.box(0.12, 2.05, 0.12, darkMat, 1.05, 1.02, -0.58, true));
      }

      const ch = this.createGamingChair(cfg.color);
      ch.group.position.set(0, 0, 1.12);
      u.add(ch.group);
      refs.chairMat = ch.mat;
    } else if (cfg.type === "racing") {
      refs.tableMat = this.std(0x1e293b, 0.5, 0.45);
      u.add(this.box(1.15, 0.18, 2.1, refs.tableMat, 0, 0.1, 0.15, true));
      refs.rgbStripMat = this.basic(0xff4757);
      refs.deskTrimMesh = this.box(1.22, 0.05, 2.15, refs.rgbStripMat, 0, 0.04, 0.15);
      u.add(refs.deskTrimMesh);

      refs.screenMat = this.basic(0xff4757);
      [-0.58, 0, 0.58].forEach((mx, idx) => {
        const rot = idx === 0 ? 0.45 : idx === 2 ? -0.45 : 0;
        const bez = this.box(0.56, 0.44, 0.06, this.std(0x0f172a), mx, 1.05, idx === 1 ? -0.68 : -0.55);
        bez.rotation.y = rot;
        u.add(bez);
        const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.36), refs.screenMat);
        scr.position.set(mx, 1.05, idx === 1 ? -0.64 : -0.51);
        scr.rotation.y = rot;
        u.add(scr);
      });

      refs.gearMat = this.std(0x94a3b8);
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.035, 8, 16), refs.gearMat);
      wheel.position.set(0, 0.78, -0.2);
      u.add(wheel);

      const ch = this.createGamingChair(0xff4757);
      ch.group.position.set(0, 0.1, 0.45);
      u.add(ch.group);
      refs.chairMat = ch.mat;
    } else if (cfg.type === "ps5") {
      refs.tableMat = this.std(0x1e293b);
      u.add(this.box(2.05, 0.52, 0.65, refs.tableMat, 0, 0.26, -0.35, true));
      refs.rgbStripMat = this.basic(0x00e5ff);
      refs.deskTrimMesh = this.box(1.9, 0.06, 0.05, refs.rgbStripMat, 0, 0.53, -0.02);
      u.add(refs.deskTrimMesh);

      refs.screenMat = this.basic(0x00e5ff);
      u.add(this.box(1.6, 0.92, 0.08, this.std(0x090d16), 0, 1.15, -0.45, true));
      const tvScr = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 0.8), refs.screenMat);
      tvScr.position.set(0, 1.15, -0.4);
      u.add(tvScr);

      refs.rigMat = this.std(0xffffff);
      u.add(this.box(0.15, 0.44, 0.28, refs.rigMat, 0.82, 0.74, -0.3));
      u.add(this.box(0.95, 0.28, 0.45, this.std(0x334155), 0, 0.14, 0.5, true));

      refs.gearMat = this.basic(0xf8fafc);
      u.add(this.box(0.18, 0.05, 0.12, refs.gearMat, -0.22, 0.31, 0.5));
      u.add(this.box(0.18, 0.05, 0.12, refs.gearMat, 0.22, 0.31, 0.5));

      refs.chairMat = this.std(0x3b82f6, 0.75);
      u.add(this.box(1.7, 0.38, 0.85, refs.chairMat, 0, 0.19, 1.42, true));
      u.add(this.box(1.7, 0.56, 0.22, refs.chairMat, 0, 0.52, 1.76, true));
      u.add(this.box(0.18, 0.52, 0.85, refs.chairMat, -0.78, 0.34, 1.42, true));
      u.add(this.box(0.18, 0.52, 0.85, refs.chairMat, 0.78, 0.34, 1.42, true));
    } else if (cfg.type === "vr") {
      refs.tableMat = this.std(0x1e1b4b, 0.35);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.28, 0.16, 22), refs.tableMat);
      base.position.y = 0.08;
      base.receiveShadow = true;
      u.add(base);

      refs.screenMat = this.basic(0xff2e97);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.06, 10, 28), refs.screenMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.17;
      u.add(ring);

      refs.chairMat = this.std(0xe2e8f0, 0.3);
      const arch = new THREE.Mesh(new THREE.TorusGeometry(1.16, 0.08, 10, 28, Math.PI), refs.chairMat);
      arch.position.y = 0.15;
      arch.castShadow = true;
      u.add(arch);

      refs.gearMat = this.basic(0x00f0ff);
      u.add(this.box(0.16, 0.24, 0.16, refs.gearMat, -1.12, 0.55, 0));
      u.add(this.box(0.16, 0.24, 0.16, refs.gearMat, 1.12, 0.55, 0));
    }

    return { unlockedGroup: u, ...refs };
  },

  applyStationPartVisuals(view, st, cfg) {
    if (!st || !st.parts) return;
    const tLvl = (st.parts.table || 1) - 1;
    const cLvl = (st.parts.chair || 1) - 1;
    const gLvl = (st.parts.gear || 1) - 1;
    const mLvl = (st.parts.monitor || 1) - 1;
    const rLvl = (st.parts.rig || 1) - 1;

    if (view.tableMat) view.tableMat.color.setHex(this.TIER_TABLE_COLORS[Math.min(5, tLvl)]);
    if (view.chairMat) view.chairMat.color.setHex(this.TIER_CHAIR_COLORS[Math.min(5, cLvl)]);
    if (view.gearMat) view.gearMat.color.setHex(this.TIER_GEAR_COLORS[Math.min(5, gLvl)]);
    if (view.rigMat) view.rigMat.color.setHex(this.TIER_RIG_COLORS[Math.min(5, rLvl)]);
    if (view.deskTrimMesh) view.deskTrimMesh.visible = cfg.type !== "pc" || tLvl >= 1;
    if (view.extraMonitorGroup) view.extraMonitorGroup.visible = mLvl >= 2;
  },

  createGamingChair(colorHex) {
    const group = new THREE.Group();
    const mat = this.std(colorHex, 0.5);
    const dark = this.std(0x0f172a);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.3, 0.32, 8), dark);
    base.position.y = 0.16;
    group.add(base);
    group.add(this.box(0.64, 0.12, 0.58, dark, 0, 0.36, 0, true));
    group.add(this.box(0.5, 0.06, 0.46, mat, 0, 0.43, 0));
    group.add(this.box(0.56, 0.78, 0.12, mat, 0, 0.78, 0.24, true));
    group.add(this.box(0.32, 0.14, 0.15, dark, 0, 1.02, 0.2));
    group.add(this.box(0.08, 0.2, 0.36, dark, -0.31, 0.5, 0.02));
    group.add(this.box(0.08, 0.2, 0.36, dark, 0.31, 0.5, 0.02));
    return { group, mat };
  },

  buildUpgradeProps(scene) {
    const propAC = new THREE.Group();
    propAC.add(this.box(1.75, 0.48, 0.38, this.std(0xffffff, 0.25), 0, 0, 0, true));
    propAC.add(this.box(1.45, 0.08, 0.05, this.basic(0x38bdf8), 0, -0.12, 0.19));
    propAC.add(this.box(0.24, 0.1, 0.05, this.basic(0x22ff88), 0.56, 0.08, 0.19));
    propAC.position.set(0.4, 2.35, -5.5);
    scene.add(propAC);

    const propWifi = new THREE.Group();
    propWifi.add(this.box(0.28, 0.18, 0.62, this.std(0x0f172a)));
    [-0.22, 0.22].forEach((az) => {
      const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.42, 6), this.std(0x1e293b));
      ant.position.set(0, 0.28, az);
      propWifi.add(ant);
    });
    propWifi.add(this.box(0.05, 0.05, 0.36, this.basic(0x22ff88), 0.14, 0, 0));
    propWifi.position.set(-5.25, 2.0, -2.7);
    scene.add(propWifi);

    const propVending = new THREE.Group();
    propVending.add(this.box(0.95, 1.98, 1.18, this.std(0xff2e63, 0.35), 0, 0.99, 0, true));
    propVending.add(this.box(0.06, 1.1, 0.82, this.std(0x0f172a, 0.2), 0.46, 1.24, 0));
    [0x00f0ff, 0x22ff88, 0xfacc15].forEach((cHex, row) => {
      for (let col = -1; col <= 1; col++) {
        const can = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.18, 8), this.basic(cHex));
        can.position.set(0.5, 0.92 + row * 0.32, col * 0.22);
        propVending.add(can);
      }
    });
    propVending.add(this.box(0.08, 0.26, 0.72, this.std(0x090d16), 0.46, 0.38, 0));
    propVending.position.set(-4.6, 0, 3.65);
    scene.add(propVending);

    return { propAC, propWifi, propVending };
  },

  buildCharacter(shirtColor, isStaff = false, isVip = false) {
    const group = new THREE.Group();
    const shirtMat = this.std(shirtColor, isVip ? 0.28 : 0.55, isVip ? 0.45 : 0);

    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.31, 0.58, 12), shirtMat);
    body.position.y = 0.46;
    body.castShadow = true;
    group.add(body);

    [-0.31, 0.31].forEach((ax) => {
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.07, 0.36, 8), shirtMat);
      arm.position.set(ax, 0.48, 0.04);
      arm.rotation.z = ax < 0 ? 0.18 : -0.18;
      group.add(arm);
    });

    const legMat = this.std(0x1e293b);
    const shoeMat = this.std(0xf8fafc);
    [-0.11, 0.11].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.22, 8), legMat);
      leg.position.set(lx, 0.14, 0);
      group.add(leg);
      group.add(this.box(0.14, 0.08, 0.22, shoeMat, lx, 0.04, 0.04));
    });

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 14), this.std(0xffd5b0, 0.6));
    head.position.y = 0.96;
    head.castShadow = true;
    group.add(head);

    const band = new THREE.Mesh(
      new THREE.TorusGeometry(0.27, 0.045, 8, 16, Math.PI),
      this.std(isStaff || isVip ? 0xfacc15 : 0x0f172a)
    );
    band.position.y = 0.99;
    group.add(band);

    const earMat = this.basic(isVip ? 0xffd700 : isStaff ? 0xfacc15 : 0x00f0ff);
    [-0.27, 0.27].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), earMat);
      ear.position.set(ex, 0.96, 0);
      group.add(ear);
    });

    if (isVip) {
      const crown = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.15, 0.18, 6),
        new THREE.MeshStandardMaterial({ color: 0xffd700, emissive: 0x775500, metalness: 0.7, roughness: 0.2 })
      );
      crown.position.y = 1.34;
      group.add(crown);

      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.05, 8, 24), this.basic(0xffd700));
      halo.rotation.x = Math.PI / 2;
      halo.position.y = 0.05;
      group.add(halo);
    }

    return group;
  }
};