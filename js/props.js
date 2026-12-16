const CafeModels = {
  // Visual upgrade color palettes (Lv.1 Basic -> Lv.6 Legend Gold)
  TIER_TABLE_COLORS: [0xdbeafe, 0x334155, 0x1e1b4b, 0x3b0764, 0x111827, 0x422006],
  TIER_CHAIR_COLORS: [0x2596ff, 0x06d6a0, 0xff2e97, 0xa855f7, 0xff4757, 0xfacc15],
  TIER_GEAR_COLORS: [0x94a3b8, 0x38bdf8, 0x22ff88, 0xff2e97, 0xc084fc, 0xfacc15],
  TIER_RIG_COLORS: [0x1f2937, 0x1e293b, 0x312e81, 0x581c87, 0x0f172a, 0x713f12],

  buildEnvironment(scene) {
    const env = new THREE.Group();

    const ground = new THREE.Mesh(
      new THREE.BoxGeometry(36, 0.5, 28),
      new THREE.MeshStandardMaterial({ color: 0x1a2238, roughness: 0.9 })
    );
    ground.position.set(3.2, -0.58, 1.5);
    ground.receiveShadow = true;
    env.add(ground);

    const grass = new THREE.Mesh(
      new THREE.BoxGeometry(24, 0.12, 17),
      new THREE.MeshStandardMaterial({ color: 0x1e5631, roughness: 0.85 })
    );
    grass.position.set(3.2, -0.32, 0.5);
    grass.receiveShadow = true;
    env.add(grass);

    const walkMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.8 });
    const frontWalk = new THREE.Mesh(new THREE.BoxGeometry(24, 0.14, 2.3), walkMat);
    frontWalk.position.set(3.2, -0.26, 7.25);
    frontWalk.receiveShadow = true;
    env.add(frontWalk);

    const rightWalk = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.14, 15), walkMat);
    rightWalk.position.set(13.4, -0.26, 1.1);
    rightWalk.receiveShadow = true;
    env.add(rightWalk);

    const road = new THREE.Mesh(
      new THREE.BoxGeometry(36, 0.08, 3.8),
      new THREE.MeshStandardMaterial({ color: 0x1e2433, roughness: 0.9 })
    );
    road.position.set(3.2, -0.32, 10.3);
    road.receiveShadow = true;
    env.add(road);

    const stripeMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    for (let sx = -11; sx <= 17; sx += 2.6) {
      const dash = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.02, 0.14), stripeMat);
      dash.position.set(sx, -0.27, 10.3);
      env.add(dash);
    }

    this.addStreetLamp(env, -4.2, 7.7);
    this.addStreetLamp(env, 12.2, 7.7);

    const pylon = new THREE.Group();
    const stand = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 2.7, 0.35),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 })
    );
    stand.position.y = 1.35;
    stand.castShadow = true;
    pylon.add(stand);

    [
      { y: 2.35, c: 0x00f0ff },
      { y: 1.95, c: 0xff2e97 },
      { y: 1.55, c: 0x22ff88 }
    ].forEach((b) => {
      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.12, 0.39),
        new THREE.MeshBasicMaterial({ color: b.c })
      );
      bar.position.y = b.y;
      pylon.add(bar);
    });
    pylon.position.set(2.2, -0.2, 7.4);
    env.add(pylon);

    this.addOutdoorTree(env, 13.8, -3.8);
    this.addOutdoorTree(env, 13.8, 2.2);
    this.addOutdoorTree(env, -6.9, 6.8);
    this.addOutdoorTree(env, -6.9, -2.5);

    scene.add(env);
    return env;
  },

  addStreetLamp(parent, x, z) {
    const lamp = new THREE.Group();
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.5 });
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 3.6, 8), poleMat);
    pole.position.y = 1.8;
    pole.castShadow = true;
    lamp.add(pole);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.85), poleMat);
    arm.position.set(0, 3.55, 0.35);
    lamp.add(arm);

    const bulb = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.12, 0.42),
      new THREE.MeshBasicMaterial({ color: 0xfff3b0 })
    );
    bulb.position.set(0, 3.45, 0.65);
    lamp.add(bulb);

    lamp.position.set(x, -0.2, z);
    parent.add(lamp);
  },

  addOutdoorTree(parent, x, z) {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.2, 0.9, 8),
      new THREE.MeshStandardMaterial({ color: 0x7c4a2d, roughness: 0.9 })
    );
    trunk.position.y = 0.45;
    trunk.castShadow = true;
    g.add(trunk);

    const leafMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.7 });
    const top1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.65, 0), leafMat);
    top1.position.y = 1.25;
    top1.castShadow = true;
    g.add(top1);

    const top2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45, 0), leafMat);
    top2.position.set(0.25, 1.65, 0.1);
    g.add(top2);

    g.position.set(x, -0.2, z);
    parent.add(g);
  },

  buildCafeShell(scene) {
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(11.4, 0.6, 12.2),
      new THREE.MeshStandardMaterial({ color: 0x1e253e, roughness: 0.7 })
    );
    base.position.set(0, -0.31, 0);
    base.receiveShadow = true;
    scene.add(base);

    const tileMatA = new THREE.MeshStandardMaterial({ color: 0x354063, roughness: 0.62 });
    const tileMatB = new THREE.MeshStandardMaterial({ color: 0x2b3452, roughness: 0.62 });
    const tileGeo = new THREE.BoxGeometry(1.06, 0.04, 1.06);

    for (let ix = -5; ix <= 4; ix++) {
      for (let iz = -5; iz <= 5; iz++) {
        const tile = new THREE.Mesh(tileGeo, (ix + iz) % 2 === 0 ? tileMatA : tileMatB);
        tile.position.set(ix * 1.08 + 0.54, 0, iz * 1.08);
        tile.receiveShadow = true;
        scene.add(tile);
      }
    }

    const carpet = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 0.05, 6.2),
      new THREE.MeshStandardMaterial({ color: 0x232c4d, roughness: 0.85 })
    );
    carpet.position.set(0.1, 0.01, -0.2);
    carpet.receiveShadow = true;
    scene.add(carpet);

    const stripMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
    [-1.08, 1.28].forEach((sx) => {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.055, 6.2), stripMat);
      strip.position.set(sx, 0.015, -0.2);
      scene.add(strip);
    });

    const wallMat = new THREE.MeshStandardMaterial({ color: 0x242d4a, roughness: 0.6 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x3b4875, roughness: 0.5 });

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(11.4, 3.2, 0.35), wallMat);
    backWall.position.set(0, 1.6, -5.85);
    backWall.receiveShadow = true;
    scene.add(backWall);

    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.35, 3.2, 12.2), wallMat);
    leftWall.position.set(-5.55, 1.6, 0);
    leftWall.receiveShadow = true;
    scene.add(leftWall);

    const boardMat = new THREE.MeshStandardMaterial({ color: 0x151b2e });
    const backBoard = new THREE.Mesh(new THREE.BoxGeometry(11.1, 0.22, 0.08), boardMat);
    backBoard.position.set(0, 0.11, -5.65);
    scene.add(backBoard);

    const leftBoard = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 11.8), boardMat);
    leftBoard.position.set(-5.35, 0.11, 0);
    scene.add(leftBoard);

    const backNeon = new THREE.Mesh(
      new THREE.BoxGeometry(11.0, 0.09, 0.08),
      new THREE.MeshBasicMaterial({ color: 0x00f0ff })
    );
    backNeon.position.set(0, 2.95, -5.64);
    scene.add(backNeon);

    const leftNeon = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.09, 11.6),
      new THREE.MeshBasicMaterial({ color: 0xff2e97 })
    );
    leftNeon.position.set(-5.34, 2.95, 0);
    scene.add(leftNeon);

    const backCap = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.14, 0.42), trimMat);
    backCap.position.set(0, 3.25, -5.85);
    scene.add(backCap);

    const leftCap = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 12.3), trimMat);
    leftCap.position.set(-5.55, 3.25, 0);
    scene.add(leftCap);

    this.addWallPoster(scene, -2.9, 1.85, -5.65, 0, 0xff2e97, 0x1d4ed8);
    this.addWallPoster(scene, 3.1, 1.85, -5.65, 0, 0x00f0ff, 0x7e22ce);
    this.addWallPoster(scene, -5.35, 1.85, -0.3, Math.PI / 2, 0x22ff88, 0x0f766e);
    this.addWallPoster(scene, -5.35, 1.85, 1.9, Math.PI / 2, 0xfacc15, 0xb91c1c);

    this.addEntranceDoorway(scene, GAME_CONFIG.DOOR.x, 5.95);

    const mat = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 0.06, 1.05),
      new THREE.MeshStandardMaterial({ color: 0x16c768, roughness: 0.7 })
    );
    mat.position.set(GAME_CONFIG.DOOR.x, 0.02, GAME_CONFIG.DOOR.z);
    mat.receiveShadow = true;
    scene.add(mat);

    this.addWaitingBench(scene, 4.75, 2.3);
    this.addTrashBin(scene, -3.15, 3.7);
    this.addPlant(scene, 4.8, -4.8);
    this.addPlant(scene, -4.6, 5.1);
  },

  buildZone2(scene, interactables) {
    const lockedGroup = new THREE.Group();
    const unlockedGroup = new THREE.Group();

    const plotPad = new THREE.Mesh(
      new THREE.BoxGeometry(6.3, 0.1, 11.8),
      new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        transparent: true,
        opacity: 0.25,
        roughness: 0.7
      })
    );
    plotPad.position.set(8.85, -0.18, 0);
    lockedGroup.add(plotPad);

    const wire = new THREE.Mesh(
      new THREE.BoxGeometry(6.4, 0.06, 11.9),
      new THREE.MeshBasicMaterial({ color: 0xfacc15, wireframe: true })
    );
    wire.position.set(8.85, -0.12, 0);
    lockedGroup.add(wire);

    const coneMat = new THREE.MeshStandardMaterial({ color: 0xff6b00, roughness: 0.4 });
    const coneBaseMat = new THREE.MeshStandardMaterial({ color: 0x1e293b });
    [
      [6.4, -4.8],
      [11.3, -4.8],
      [6.4, 4.8],
      [11.3, 4.8]
    ].forEach(([cx, cz]) => {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.65, 10), coneMat);
      cone.position.set(cx, 0.15, cz);
      cone.castShadow = true;
      lockedGroup.add(cone);

      const cb = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.08, 0.54), coneBaseMat);
      cb.position.set(cx, -0.15, cz);
      lockedGroup.add(cb);
    });

    const expandHit = new THREE.Mesh(
      new THREE.BoxGeometry(6.4, 2.5, 11.8),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    expandHit.position.set(8.85, 1.0, 0);
    expandHit.userData = { type: "expand", id: "zone2" };
    lockedGroup.add(expandHit);
    interactables.push(expandHit);

    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(6.7, 0.6, 12.2),
      new THREE.MeshStandardMaterial({ color: 0x1e253e, roughness: 0.7 })
    );
    slab.position.set(9.0, -0.31, 0);
    slab.receiveShadow = true;
    unlockedGroup.add(slab);

    const z2MatA = new THREE.MeshStandardMaterial({ color: 0x3b2f63, roughness: 0.6 });
    const z2MatB = new THREE.MeshStandardMaterial({ color: 0x2d244d, roughness: 0.6 });
    const tileGeo = new THREE.BoxGeometry(1.06, 0.04, 1.06);

    for (let ix = 5; ix <= 10; ix++) {
      for (let iz = -5; iz <= 5; iz++) {
        const tile = new THREE.Mesh(tileGeo, (ix + iz) % 2 === 0 ? z2MatA : z2MatB);
        tile.position.set(ix * 1.08 + 0.54, 0, iz * 1.08);
        tile.receiveShadow = true;
        unlockedGroup.add(tile);
      }
    }

    const dividerStrip = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.06, 11.6),
      new THREE.MeshBasicMaterial({ color: 0xfacc15 })
    );
    dividerStrip.position.set(5.45, 0.02, 0);
    unlockedGroup.add(dividerStrip);

    const wallMat = new THREE.MeshStandardMaterial({ color: 0x242d4a, roughness: 0.6 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x3b4875, roughness: 0.5 });

    const backWall2 = new THREE.Mesh(new THREE.BoxGeometry(6.7, 3.2, 0.35), wallMat);
    backWall2.position.set(9.0, 1.6, -5.85);
    backWall2.receiveShadow = true;
    unlockedGroup.add(backWall2);

    const backCap2 = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.14, 0.42), trimMat);
    backCap2.position.set(9.0, 3.25, -5.85);
    unlockedGroup.add(backCap2);

    const backNeon2 = new THREE.Mesh(
      new THREE.BoxGeometry(6.4, 0.09, 0.08),
      new THREE.MeshBasicMaterial({ color: 0xfacc15 })
    );
    backNeon2.position.set(9.0, 2.95, -5.64);
    unlockedGroup.add(backNeon2);

    this.addWallPoster(unlockedGroup, 8.4, 1.9, -5.65, 0, 0xfacc15, 0x9333ea);
    this.addPlant(unlockedGroup, 11.6, -4.8);
    this.addPlant(unlockedGroup, 11.6, 4.9);

    scene.add(lockedGroup);
    scene.add(unlockedGroup);
    return { lockedGroup, unlockedGroup };
  },

  addWallPoster(parent, x, y, z, rotY, borderHex, artHex) {
    const g = new THREE.Group();
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(1.25, 0.9, 0.05),
      new THREE.MeshBasicMaterial({ color: borderHex })
    );
    g.add(frame);

    const art = new THREE.Mesh(
      new THREE.BoxGeometry(1.12, 0.76, 0.06),
      new THREE.MeshStandardMaterial({ color: artHex, roughness: 0.4 })
    );
    g.add(art);

    const icon = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.28, 0.07),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    g.add(icon);

    g.position.set(x, y, z);
    g.rotation.y = rotY;
    parent.add(g);
  },

  addEntranceDoorway(scene, x, z) {
    const g = new THREE.Group();
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.4 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.35,
      roughness: 0.1
    });

    [-1.05, 1.05].forEach((px) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.4, 0.18), frameMat);
      post.position.set(px, 1.2, 0);
      post.castShadow = true;
      g.add(post);
    });

    const header = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.24, 0.24), frameMat);
    header.position.set(0, 2.45, 0);
    header.castShadow = true;
    g.add(header);

    const openGlow = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 0.14, 0.08),
      new THREE.MeshBasicMaterial({ color: 0x22ff88 })
    );
    openGlow.position.set(0, 2.68, 0.1);
    g.add(openGlow);

    [-0.78, 0.78].forEach((gx) => {
      const pane = new THREE.Mesh(new THREE.BoxGeometry(0.36, 2.25, 0.05), glassMat);
      pane.position.set(gx, 1.15, 0);
      g.add(pane);
    });

    g.position.set(x, 0, z);
    scene.add(g);
  },

  addWaitingBench(scene, x, z) {
    const g = new THREE.Group();
    const seat = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 0.12, 1.85),
      new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.65 })
    );
    seat.position.y = 0.42;
    seat.castShadow = true;
    g.add(seat);

    const legMat = new THREE.MeshStandardMaterial({ color: 0x0f172a });
    [-0.7, 0.7].forEach((lz) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.4, 0.12), legMat);
      leg.position.set(0, 0.2, lz);
      g.add(leg);
    });

    g.position.set(x, 0, z);
    scene.add(g);
  },

  addTrashBin(scene, x, z) {
    const g = new THREE.Group();
    const bin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.19, 0.56, 10),
      new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.5 })
    );
    bin.position.y = 0.28;
    bin.castShadow = true;
    g.add(bin);

    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.24, 0.03, 8, 14),
      new THREE.MeshStandardMaterial({ color: 0x0f172a })
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.56;
    g.add(rim);

    g.position.set(x, 0, z);
    scene.add(g);
  },

  addPlant(parent, x, z) {
    const group = new THREE.Group();
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.24, 0.45, 10),
      new THREE.MeshStandardMaterial({ color: 0xe07a5f, roughness: 0.7 })
    );
    pot.position.y = 0.22;
    pot.castShadow = true;
    group.add(pot);

    const bush = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.45, 0),
      new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.6 })
    );
    bush.position.y = 0.72;
    bush.castShadow = true;
    group.add(bush);

    group.position.set(x, 0, z);
    parent.add(group);
  },

  buildCounter(scene, interactables) {
    const c = GAME_CONFIG.COUNTER;
    const group = new THREE.Group();

    const desk = new THREE.Mesh(
      new THREE.BoxGeometry(2.5, 0.92, 0.95),
      new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.4 })
    );
    desk.position.y = 0.46;
    desk.castShadow = true;
    desk.receiveShadow = true;
    group.add(desk);

    const top = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.08, 1.05),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 })
    );
    top.position.y = 0.95;
    top.castShadow = true;
    group.add(top);

    const neon = new THREE.Mesh(
      new THREE.BoxGeometry(2.3, 0.09, 0.05),
      new THREE.MeshBasicMaterial({ color: 0x22ff88 })
    );
    neon.position.set(0, 0.55, 0.48);
    group.add(neon);

    const stand = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.2, 0.1),
      new THREE.MeshStandardMaterial({ color: 0x0f172a })
    );
    stand.position.set(0.45, 1.06, -0.05);
    group.add(stand);

    const mon = new THREE.Mesh(
      new THREE.BoxGeometry(0.58, 0.4, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x0f172a })
    );
    mon.position.set(0.45, 1.28, -0.05);
    mon.castShadow = true;
    group.add(mon);

    const scr = new THREE.Mesh(
      new THREE.PlaneGeometry(0.48, 0.3),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    scr.position.set(0.45, 1.28, 0.0);
    group.add(scr);

    const cashBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.22, 0.42),
      new THREE.MeshStandardMaterial({ color: 0x334155 })
    );
    cashBox.position.set(-0.55, 1.09, 0.0);
    cashBox.castShadow = true;
    group.add(cashBox);

    const kb = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.04, 0.16),
      new THREE.MeshStandardMaterial({ color: 0x0f172a })
    );
    kb.position.set(0.45, 1.01, -0.28);
    group.add(kb);

    const hitBox = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 2.2, 2.5),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitBox.position.set(0.2, 1.0, 0.65);
    hitBox.userData = { type: "counter" };
    group.add(hitBox);
    interactables.push(hitBox);

    group.position.set(c.x, 0, c.z);
    scene.add(group);
  },

  buildStationMeshes(cfg) {
    const unlockedGroup = new THREE.Group();
    const partRefs = {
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
      const legMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 });

      partRefs.tableMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.38 });
      const tabletop = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.1, 0.96), partRefs.tableMat);
      tabletop.position.set(0, 0.74, -0.2);
      tabletop.castShadow = true;
      tabletop.receiveShadow = true;
      unlockedGroup.add(tabletop);

      [-0.88, 0.88].forEach((lx) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 0.84), legMat);
        leg.position.set(lx, 0.36, -0.2);
        leg.castShadow = true;
        unlockedGroup.add(leg);
      });

      const pad = new THREE.Mesh(
        new THREE.BoxGeometry(0.98, 0.02, 0.38),
        new THREE.MeshStandardMaterial({ color: 0x0f172a })
      );
      pad.position.set(-0.12, 0.8, 0.02);
      unlockedGroup.add(pad);

      // Upgradeable Keyboard & Mouse
      partRefs.gearMat = new THREE.MeshBasicMaterial({ color: cfg.color });
      const kb = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.04, 0.18), partRefs.gearMat);
      kb.position.set(-0.22, 0.82, 0.03);
      unlockedGroup.add(kb);

      const mouse = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.04, 0.15), partRefs.gearMat);
      mouse.position.set(0.22, 0.82, 0.04);
      unlockedGroup.add(mouse);

      // Monitor(s)
      partRefs.screenMat = new THREE.MeshBasicMaterial({ color: cfg.color });
      const mainX = isPro ? -0.42 : -0.14;
      const mStand = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.2, 0.08), legMat);
      mStand.position.set(mainX, 0.88, -0.4);
      unlockedGroup.add(mStand);

      const bezel = new THREE.Mesh(
        new THREE.BoxGeometry(0.64, 0.44, 0.06),
        new THREE.MeshStandardMaterial({ color: 0x0f172a })
      );
      bezel.position.set(mainX, 1.15, -0.38);
      bezel.castShadow = true;
      unlockedGroup.add(bezel);

      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.36), partRefs.screenMat);
      scr.position.set(mainX, 1.15, -0.34);
      unlockedGroup.add(scr);

      // Secondary Monitor (already on Pro rigs; unlocks at Monitor Lv.3+ on Normal PC!)
      const extraMon = new THREE.Group();
      const exX = isPro ? 0.24 : 0.32;
      const exStand = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.2, 0.08), legMat);
      exStand.position.set(exX, 0.88, -0.4);
      extraMon.add(exStand);

      const exBezel = new THREE.Mesh(
        new THREE.BoxGeometry(0.54, 0.4, 0.06),
        new THREE.MeshStandardMaterial({ color: 0x0f172a })
      );
      exBezel.position.set(exX, 1.13, -0.38);
      exBezel.rotation.y = -0.22;
      exBezel.castShadow = true;
      extraMon.add(exBezel);

      const exScr = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.32), partRefs.screenMat);
      exScr.position.set(exX - 0.01, 1.13, -0.34);
      exScr.rotation.y = -0.22;
      extraMon.add(exScr);

      unlockedGroup.add(extraMon);
      partRefs.extraMonitorGroup = isPro ? null : extraMon;

      // PC Tower + RGB Fans
      partRefs.rigMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.25 });
      const tower = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.56, 0.48), partRefs.rigMat);
      tower.position.set(0.76, 1.07, -0.22);
      tower.castShadow = true;
      unlockedGroup.add(tower);

      partRefs.rgbStripMat = new THREE.MeshBasicMaterial({ color: cfg.color });
      [0.92, 1.08, 1.24].forEach((fy) => {
        const fan = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 10), partRefs.rgbStripMat);
        fan.rotation.x = Math.PI / 2;
        fan.position.set(0.76, fy, 0.03);
        unlockedGroup.add(fan);
      });

      // Glowing Neon Desk Trim (unlocks visually at Table Lv.2+ on Normal PC)
      const strip = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.06, 0.05), partRefs.rgbStripMat);
      strip.position.set(0, 0.76, 0.29);
      unlockedGroup.add(strip);
      partRefs.deskTrimMesh = strip;

      if (cfg.type === "streamer") {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.72, 6), legMat);
        pole.position.set(-0.78, 1.15, -0.45);
        unlockedGroup.add(pole);

        const ringLight = new THREE.Mesh(
          new THREE.TorusGeometry(0.22, 0.035, 8, 20),
          new THREE.MeshBasicMaterial({ color: 0xffffff })
        );
        ringLight.position.set(-0.78, 1.62, -0.45);
        unlockedGroup.add(ringLight);
      }

      if (cfg.type === "esports") {
        const podBase = new THREE.Mesh(
          new THREE.BoxGeometry(2.35, 0.08, 2.35),
          new THREE.MeshStandardMaterial({ color: 0x1e1b4b })
        );
        podBase.position.set(0, 0.04, 0.35);
        unlockedGroup.add(podBase);

        const goldFrame = new THREE.Mesh(
          new THREE.BoxGeometry(2.2, 0.1, 0.1),
          new THREE.MeshBasicMaterial({ color: 0xfacc15 })
        );
        goldFrame.position.set(0, 2.05, -0.58);
        unlockedGroup.add(goldFrame);

        [-1.05, 1.05].forEach((px) => {
          const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.05, 0.12), legMat);
          pillar.position.set(px, 1.02, -0.58);
          pillar.castShadow = true;
          unlockedGroup.add(pillar);
        });
      }

      const builtChair = this.createGamingChair(cfg.color);
      builtChair.group.position.set(0, 0, 1.12);
      unlockedGroup.add(builtChair.group);
      partRefs.chairMat = builtChair.mat;
    } else if (cfg.type === "racing") {
      partRefs.tableMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.45 });
      const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.18, 2.1), partRefs.tableMat);
      chassis.position.set(0, 0.1, 0.15);
      chassis.castShadow = true;
      unlockedGroup.add(chassis);

      partRefs.rgbStripMat = new THREE.MeshBasicMaterial({ color: 0xff4757 });
      const glow = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.05, 2.15), partRefs.rgbStripMat);
      glow.position.set(0, 0.04, 0.15);
      unlockedGroup.add(glow);
      partRefs.deskTrimMesh = glow;

      partRefs.screenMat = new THREE.MeshBasicMaterial({ color: 0xff4757 });
      [-0.58, 0, 0.58].forEach((mx, idx) => {
        const bezel = new THREE.Mesh(
          new THREE.BoxGeometry(0.56, 0.44, 0.06),
          new THREE.MeshStandardMaterial({ color: 0x0f172a })
        );
        bezel.position.set(mx, 1.05, idx === 1 ? -0.68 : -0.55);
        bezel.rotation.y = idx === 0 ? 0.45 : idx === 2 ? -0.45 : 0;
        unlockedGroup.add(bezel);

        const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.36), partRefs.screenMat);
        scr.position.set(mx, 1.05, idx === 1 ? -0.64 : -0.51);
        scr.rotation.y = idx === 0 ? 0.45 : idx === 2 ? -0.45 : 0;
        unlockedGroup.add(scr);
      });

      partRefs.gearMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8 });
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.035, 8, 16), partRefs.gearMat);
      wheel.position.set(0, 0.78, -0.2);
      unlockedGroup.add(wheel);

      const builtSeat = this.createGamingChair(0xff4757);
      builtSeat.group.position.set(0, 0.1, 0.45);
      unlockedGroup.add(builtSeat.group);
      partRefs.chairMat = builtSeat.mat;
    } else if (cfg.type === "ps5") {
      partRefs.tableMat = new THREE.MeshStandardMaterial({ color: 0x1e293b });
      const stand = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.52, 0.65), partRefs.tableMat);
      stand.position.set(0, 0.26, -0.35);
      stand.castShadow = true;
      unlockedGroup.add(stand);

      partRefs.rgbStripMat = new THREE.MeshBasicMaterial({ color: 0x00e5ff });
      const ledBar = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.06, 0.05), partRefs.rgbStripMat);
      ledBar.position.set(0, 0.53, -0.02);
      unlockedGroup.add(ledBar);
      partRefs.deskTrimMesh = ledBar;

      partRefs.screenMat = new THREE.MeshBasicMaterial({ color: 0x00e5ff });
      const tv = new THREE.Mesh(
        new THREE.BoxGeometry(1.6, 0.92, 0.08),
        new THREE.MeshStandardMaterial({ color: 0x090d16 })
      );
      tv.position.set(0, 1.15, -0.45);
      tv.castShadow = true;
      unlockedGroup.add(tv);

      const tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 0.8), partRefs.screenMat);
      tvScreen.position.set(0, 1.15, -0.4);
      unlockedGroup.add(tvScreen);

      partRefs.rigMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
      const ps5 = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.44, 0.28), partRefs.rigMat);
      ps5.position.set(0.82, 0.74, -0.3);
      unlockedGroup.add(ps5);

      const cTable = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.28, 0.45),
        new THREE.MeshStandardMaterial({ color: 0x334155 })
      );
      cTable.position.set(0, 0.14, 0.5);
      cTable.castShadow = true;
      unlockedGroup.add(cTable);

      partRefs.gearMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
      [-0.22, 0.22].forEach((gx) => {
        const gp = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 0.12), partRefs.gearMat);
        gp.position.set(gx, 0.31, 0.5);
        unlockedGroup.add(gp);
      });

      partRefs.chairMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.75 });
      const seat = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.38, 0.85), partRefs.chairMat);
      seat.position.set(0, 0.19, 1.42);
      seat.castShadow = true;
      unlockedGroup.add(seat);

      const back = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.56, 0.22), partRefs.chairMat);
      back.position.set(0, 0.52, 1.76);
      back.castShadow = true;
      unlockedGroup.add(back);

      [-0.78, 0.78].forEach((ax) => {
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.52, 0.85), partRefs.chairMat);
        arm.position.set(ax, 0.34, 1.42);
        arm.castShadow = true;
        unlockedGroup.add(arm);
      });
    } else if (cfg.type === "vr") {
      partRefs.tableMat = new THREE.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.35 });
      const base = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.28, 0.16, 22), partRefs.tableMat);
      base.position.y = 0.08;
      base.receiveShadow = true;
      unlockedGroup.add(base);

      partRefs.screenMat = new THREE.MeshBasicMaterial({ color: 0xff2e97 });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.06, 10, 28), partRefs.screenMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.17;
      unlockedGroup.add(ring);

      partRefs.chairMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3 });
      const arch = new THREE.Mesh(new THREE.TorusGeometry(1.16, 0.08, 10, 28, Math.PI), partRefs.chairMat);
      arch.position.y = 0.15;
      arch.castShadow = true;
      unlockedGroup.add(arch);

      partRefs.gearMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
      [-1.12, 1.12].forEach((px) => {
        const pod = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, 0.16), partRefs.gearMat);
        pod.position.set(px, 0.55, 0);
        unlockedGroup.add(pod);
      });
    }

    return { unlockedGroup, ...partRefs };
  },

  // Live 3D visual upgrades based on THIS station's individual part levels!
  applyStationPartVisuals(view, st, cfg) {
    if (!st || !st.parts) return;
    const tLvl = (st.parts.table || 1) - 1;
    const cLvl = (st.parts.chair || 1) - 1;
    const gLvl = (st.parts.gear || 1) - 1;
    const mLvl = (st.parts.monitor || 1) - 1;
    const rLvl = (st.parts.rig || 1) - 1;

    if (view.tableMat) {
      view.tableMat.color.setHex(this.TIER_TABLE_COLORS[Math.min(5, tLvl)]);
    }
    if (view.chairMat) {
      view.chairMat.color.setHex(this.TIER_CHAIR_COLORS[Math.min(5, cLvl)]);
    }
    if (view.gearMat) {
      view.gearMat.color.setHex(this.TIER_GEAR_COLORS[Math.min(5, gLvl)]);
    }
    if (view.rigMat) {
      view.rigMat.color.setHex(this.TIER_RIG_COLORS[Math.min(5, rLvl)]);
    }
    if (view.deskTrimMesh) {
      // Neon desk trim appears once Table reaches Lv.2+ (always on for pro setups)
      view.deskTrimMesh.visible = cfg.type !== "pc" || tLvl >= 1;
    }
    if (view.extraMonitorGroup) {
      // Bonus 2nd monitor appears on Normal PC once Monitor part reaches Lv.3+!
      view.extraMonitorGroup.visible = mLvl >= 2;
    }
  },

  createGamingChair(colorHex) {
    const group = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.5 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x0f172a });

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.3, 0.32, 8), dark);
    base.position.y = 0.16;
    group.add(base);

    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.12, 0.58), dark);
    seat.position.y = 0.36;
    seat.castShadow = true;
    group.add(seat);

    const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.46), mat);
    cushion.position.y = 0.43;
    group.add(cushion);

    const back = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.78, 0.12), mat);
    back.position.set(0, 0.78, 0.24);
    back.castShadow = true;
    group.add(back);

    const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.15), dark);
    pillow.position.set(0, 1.02, 0.2);
    group.add(pillow);

    [-0.31, 0.31].forEach((ax) => {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.2, 0.36), dark);
      arm.position.set(ax, 0.5, 0.02);
      group.add(arm);
    });

    return { group, mat };
  },

  buildUpgradeProps(scene) {
    const propAC = new THREE.Group();
    const acBody = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 0.48, 0.38),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 })
    );
    acBody.castShadow = true;
    propAC.add(acBody);

    const acVent = new THREE.Mesh(
      new THREE.BoxGeometry(1.45, 0.08, 0.05),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    acVent.position.set(0, -0.12, 0.19);
    propAC.add(acVent);

    const acTemp = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.1, 0.05),
      new THREE.MeshBasicMaterial({ color: 0x22ff88 })
    );
    acTemp.position.set(0.56, 0.08, 0.19);
    propAC.add(acTemp);
    propAC.position.set(0.4, 2.35, -5.5);
    scene.add(propAC);

    const propWifi = new THREE.Group();
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.18, 0.62),
      new THREE.MeshStandardMaterial({ color: 0x0f172a })
    );
    propWifi.add(box);

    [-0.22, 0.22].forEach((az) => {
      const ant = new THREE.Mesh(
        new THREE.CylinderGeometry(0.02, 0.02, 0.42, 6),
        new THREE.MeshStandardMaterial({ color: 0x1e293b })
      );
      ant.position.set(0, 0.28, az);
      propWifi.add(ant);
    });

    const led = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.05, 0.36),
      new THREE.MeshBasicMaterial({ color: 0x22ff88 })
    );
    led.position.set(0.14, 0, 0);
    propWifi.add(led);
    propWifi.position.set(-5.25, 2.0, -2.7);
    scene.add(propWifi);

    const propVending = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 1.98, 1.18),
      new THREE.MeshStandardMaterial({ color: 0xff2e63, roughness: 0.35 })
    );
    body.position.y = 0.99;
    body.castShadow = true;
    propVending.add(body);

    const glass = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 1.1, 0.82),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2 })
    );
    glass.position.set(0.46, 1.24, 0);
    propVending.add(glass);

    const canColors = [0x00f0ff, 0x22ff88, 0xfacc15];
    for (let row = 0; row < 3; row++) {
      for (let col = -1; col <= 1; col++) {
        const can = new THREE.Mesh(
          new THREE.CylinderGeometry(0.06, 0.06, 0.18, 8),
          new THREE.MeshBasicMaterial({ color: canColors[row] })
        );
        can.position.set(0.5, 0.92 + row * 0.32, col * 0.22);
        propVending.add(can);
      }
    }

    const slot = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.26, 0.72),
      new THREE.MeshStandardMaterial({ color: 0x090d16 })
    );
    slot.position.set(0.46, 0.38, 0);
    propVending.add(slot);

    propVending.position.set(-4.6, 0, 3.65);
    scene.add(propVending);

    return { propAC, propWifi, propVending };
  },

  buildCharacter(shirtColor, isStaff = false, isVip = false) {
    const group = new THREE.Group();

    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.26, 0.31, 0.58, 12),
      new THREE.MeshStandardMaterial({
        color: shirtColor,
        roughness: isVip ? 0.28 : 0.55,
        metalness: isVip ? 0.45 : 0
      })
    );
    body.position.y = 0.46;
    body.castShadow = true;
    group.add(body);

    const armMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.55 });
    [-0.31, 0.31].forEach((ax) => {
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.07, 0.36, 8), armMat);
      arm.position.set(ax, 0.48, 0.04);
      arm.rotation.z = ax < 0 ? 0.18 : -0.18;
      group.add(arm);
    });

    const legMat = new THREE.MeshStandardMaterial({ color: 0x1e293b });
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc });
    [-0.11, 0.11].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.22, 8), legMat);
      leg.position.set(lx, 0.14, 0);
      group.add(leg);

      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.22), shoeMat);
      shoe.position.set(lx, 0.04, 0.04);
      group.add(shoe);
    });

    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 14, 14),
      new THREE.MeshStandardMaterial({ color: 0xffd5b0, roughness: 0.6 })
    );
    head.position.y = 0.96;
    head.castShadow = true;
    group.add(head);

    const band = new THREE.Mesh(
      new THREE.TorusGeometry(0.27, 0.045, 8, 16, Math.PI),
      new THREE.MeshStandardMaterial({ color: isStaff || isVip ? 0xfacc15 : 0x0f172a })
    );
    band.position.y = 0.99;
    group.add(band);

    const earMat = new THREE.MeshBasicMaterial({
      color: isVip ? 0xffd700 : isStaff ? 0xfacc15 : 0x00f0ff
    });
    [-0.27, 0.27].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), earMat);
      ear.position.set(ex, 0.96, 0);
      group.add(ear);
    });

    if (isVip) {
      const crown = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.15, 0.18, 6),
        new THREE.MeshStandardMaterial({
          color: 0xffd700,
          emissive: 0x775500,
          metalness: 0.7,
          roughness: 0.2
        })
      );
      crown.position.y = 1.34;
      group.add(crown);

      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(0.52, 0.05, 8, 24),
        new THREE.MeshBasicMaterial({ color: 0xffd700 })
      );
      halo.rotation.x = Math.PI / 2;
      halo.position.y = 0.05;
      group.add(halo);
    }

    return group;
  }
};