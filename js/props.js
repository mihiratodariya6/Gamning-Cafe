const CafeModels = {
  buildEnvironment(scene) {
    const env = new THREE.Group();

    // Outer ground plaza (removes floating box look)
    const ground = new THREE.Mesh(
      new THREE.BoxGeometry(26, 0.5, 26),
      new THREE.MeshStandardMaterial({ color: 0x1a2238, roughness: 0.9 })
    );
    ground.position.set(1.2, -0.58, 1.5);
    ground.receiveShadow = true;
    env.add(ground);

    // Grass strips around cafe
    const grassMat = new THREE.MeshStandardMaterial({ color: 0x1e5631, roughness: 0.85 });
    const grassFront = new THREE.Mesh(new THREE.BoxGeometry(15.5, 0.12, 16.5), grassMat);
    grassFront.position.set(0.8, -0.32, 0.6);
    grassFront.receiveShadow = true;
    env.add(grassFront);

    // Concrete sidewalk along front & right entrance
    const walkMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.8 });
    const frontWalk = new THREE.Mesh(new THREE.BoxGeometry(15.6, 0.14, 2.2), walkMat);
    frontWalk.position.set(0.9, -0.26, 7.2);
    frontWalk.receiveShadow = true;
    env.add(frontWalk);

    const rightWalk = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.14, 14.4), walkMat);
    rightWalk.position.set(6.75, -0.26, 1.1);
    rightWalk.receiveShadow = true;
    env.add(rightWalk);

    // Asphalt road in front of the cafe
    const road = new THREE.Mesh(
      new THREE.BoxGeometry(26, 0.08, 3.8),
      new THREE.MeshStandardMaterial({ color: 0x1e2433, roughness: 0.9 })
    );
    road.position.set(1.2, -0.32, 10.2);
    road.receiveShadow = true;
    env.add(road);

    // Yellow dashed road lane markings
    const stripeMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    for (let sx = -9; sx <= 11; sx += 2.6) {
      const dash = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.02, 0.14), stripeMat);
      dash.position.set(sx, -0.27, 10.2);
      env.add(dash);
    }

    // Glowing Streetlamp on sidewalk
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

    lamp.position.set(-4.2, -0.2, 7.6);
    env.add(lamp);

    // Outdoor Neon Cafe Pylon Sign
    const pylon = new THREE.Group();
    const stand = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 2.7, 0.35),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 })
    );
    stand.position.y = 1.35;
    stand.castShadow = true;
    pylon.add(stand);

    const neonBar1 = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.12, 0.39),
      new THREE.MeshBasicMaterial({ color: 0x00f0ff })
    );
    neonBar1.position.y = 2.35;
    pylon.add(neonBar1);

    const neonBar2 = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.12, 0.39),
      new THREE.MeshBasicMaterial({ color: 0xff2e97 })
    );
    neonBar2.position.y = 1.95;
    pylon.add(neonBar2);

    const neonBar3 = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.12, 0.39),
      new THREE.MeshBasicMaterial({ color: 0x22ff88 })
    );
    neonBar3.position.y = 1.55;
    pylon.add(neonBar3);

    pylon.position.set(6.9, -0.2, 6.9);
    env.add(pylon);

    // Small Outdoor Trees
    this.addOutdoorTree(env, 7.1, -3.5);
    this.addOutdoorTree(env, 7.1, 1.8);
    this.addOutdoorTree(env, -6.7, 6.9);

    scene.add(env);
    return env;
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
    // Foundation slab
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(11.4, 0.6, 12.2),
      new THREE.MeshStandardMaterial({ color: 0x1e253e, roughness: 0.7 })
    );
    base.position.set(0, -0.31, 0);
    base.receiveShadow = true;
    scene.add(base);

    // Checkerboard tiles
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

    // Center neon carpet runner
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

    // Cutaway Back & Left Walls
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

    // Baseboards along bottom of walls
    const boardMat = new THREE.MeshStandardMaterial({ color: 0x151b2e });
    const backBoard = new THREE.Mesh(new THREE.BoxGeometry(11.1, 0.22, 0.08), boardMat);
    backBoard.position.set(0, 0.11, -5.65);
    scene.add(backBoard);

    const leftBoard = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 11.8), boardMat);
    leftBoard.position.set(-5.35, 0.11, 0);
    scene.add(leftBoard);

    // Neon accent strips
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

    // Wall Trim Caps
    const backCap = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.14, 0.42), trimMat);
    backCap.position.set(0, 3.25, -5.85);
    scene.add(backCap);

    const leftCap = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 12.3), trimMat);
    leftCap.position.set(-5.55, 3.25, 0);
    scene.add(leftCap);

    // Framed Neon Gaming Posters on Walls
    this.addWallPoster(scene, -2.9, 1.85, -5.65, 0, 0xff2e97, 0x1d4ed8);
    this.addWallPoster(scene, 3.1, 1.85, -5.65, 0, 0x00f0ff, 0x7e22ce);
    this.addWallPoster(scene, -5.35, 1.85, -0.3, Math.PI / 2, 0x22ff88, 0x0f766e);
    this.addWallPoster(scene, -5.35, 1.85, 1.9, Math.PI / 2, 0xfacc15, 0xb91c1c);

    // Glass Entrance Archway (Front-Right)
    this.addEntranceDoorway(scene, GAME_CONFIG.DOOR.x, 5.95);

    // Welcome Mat
    const mat = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 0.06, 1.05),
      new THREE.MeshStandardMaterial({ color: 0x16c768, roughness: 0.7 })
    );
    mat.position.set(GAME_CONFIG.DOOR.x, 0.02, GAME_CONFIG.DOOR.z);
    mat.receiveShadow = true;
    scene.add(mat);

    // Waiting Bench & Trash Bin inside cafe
    this.addWaitingBench(scene, 4.75, 2.3);
    this.addTrashBin(scene, -3.15, 3.7);

    // Corner Potted Plants
    this.addPlant(scene, 4.8, -4.8);
    this.addPlant(scene, -4.6, 5.1);
  },

  addWallPoster(scene, x, y, z, rotY, borderHex, artHex) {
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

    // Minimalist graphic shape inside poster
    const icon = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.28, 0.07),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    g.add(icon);

    g.position.set(x, y, z);
    g.rotation.y = rotY;
    scene.add(g);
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

    // Left & Right Door Posts
    [-1.05, 1.05].forEach((px) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.4, 0.18), frameMat);
      post.position.set(px, 1.2, 0);
      post.castShadow = true;
      g.add(post);
    });

    // Top Header Beam
    const header = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.24, 0.24), frameMat);
    header.position.set(0, 2.45, 0);
    header.castShadow = true;
    g.add(header);

    // Glowing Green OPEN Neon Bar above doorway
    const openGlow = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 0.14, 0.08),
      new THREE.MeshBasicMaterial({ color: 0x22ff88 })
    );
    openGlow.position.set(0, 2.68, 0.1);
    g.add(openGlow);

    // Open Sliding Glass Side Panels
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

  addPlant(scene, x, z) {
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
    scene.add(group);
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

    // Billing Monitor + Stand + Mini Keyboard + Cash Register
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
    let screenMat = null;
    let rgbStripMat = null;

    if (cfg.type === "pc" || cfg.type === "rgb") {
      const isRgb = cfg.type === "rgb";
      const deskColor = isRgb ? 0x1e1b4b : 0xf8fafc;
      const legMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 });

      // Tabletop + Sleek Metal Legs
      const tabletop = new THREE.Mesh(
        new THREE.BoxGeometry(1.9, 0.1, 0.96),
        new THREE.MeshStandardMaterial({ color: deskColor, roughness: 0.4 })
      );
      tabletop.position.set(0, 0.74, -0.2);
      tabletop.castShadow = true;
      tabletop.receiveShadow = true;
      unlockedGroup.add(tabletop);

      [-0.86, 0.86].forEach((lx) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 0.84), legMat);
        leg.position.set(lx, 0.36, -0.2);
        leg.castShadow = true;
        unlockedGroup.add(leg);
      });

      // Back modesty panel
      const backPanel = new THREE.Mesh(
        new THREE.BoxGeometry(1.72, 0.48, 0.06),
        new THREE.MeshStandardMaterial({ color: isRgb ? 0x16143a : 0xe2e8f0 })
      );
      backPanel.position.set(0, 0.46, -0.62);
      unlockedGroup.add(backPanel);

      // Extended Mousepad + Glowing Keyboard + Mouse
      const pad = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.02, 0.38),
        new THREE.MeshStandardMaterial({ color: 0x0f172a })
      );
      pad.position.set(-0.12, 0.8, 0.02);
      unlockedGroup.add(pad);

      const kb = new THREE.Mesh(
        new THREE.BoxGeometry(0.5, 0.04, 0.18),
        new THREE.MeshBasicMaterial({ color: isRgb ? 0xff2e97 : 0x38bdf8 })
      );
      kb.position.set(-0.22, 0.82, 0.03);
      unlockedGroup.add(kb);

      const mouse = new THREE.Mesh(
        new THREE.BoxGeometry(0.1, 0.04, 0.15),
        new THREE.MeshBasicMaterial({ color: isRgb ? 0x00f0ff : 0xffffff })
      );
      mouse.position.set(0.22, 0.82, 0.04);
      unlockedGroup.add(mouse);

      // Monitor(s) with Stand
      screenMat = new THREE.MeshBasicMaterial({ color: cfg.color });
      const monCount = isRgb ? 2 : 1;
      for (let m = 0; m < monCount; m++) {
        const mx = monCount === 2 ? (m === 0 ? -0.42 : 0.24) : -0.14;
        const mStand = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.2, 0.08), legMat);
        mStand.position.set(mx, 0.88, -0.4);
        unlockedGroup.add(mStand);

        const bezel = new THREE.Mesh(
          new THREE.BoxGeometry(0.64, 0.44, 0.06),
          new THREE.MeshStandardMaterial({ color: 0x0f172a })
        );
        bezel.position.set(mx, 1.15, -0.38);
        bezel.castShadow = true;
        unlockedGroup.add(bezel);

        const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.36), screenMat);
        scr.position.set(mx, 1.15, -0.34);
        unlockedGroup.add(scr);
      }

      // PC Tower with Glowing Front RGB Fans
      const tower = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.56, 0.48),
        new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.25 })
      );
      tower.position.set(0.75, 1.07, -0.22);
      tower.castShadow = true;
      unlockedGroup.add(tower);

      const fanColor = isRgb ? 0xc084fc : 0x38bdf8;
      rgbStripMat = new THREE.MeshBasicMaterial({ color: fanColor });
      [0.92, 1.08, 1.24].forEach((fy) => {
        const fan = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 10), rgbStripMat);
        fan.rotation.x = Math.PI / 2;
        fan.position.set(0.75, fy, 0.03);
        unlockedGroup.add(fan);
      });

      if (isRgb) {
        const strip = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.06, 0.05), rgbStripMat);
        strip.position.set(0, 0.76, 0.29);
        unlockedGroup.add(strip);
      }

      // Detailed Racing Gaming Chair
      const chairColor = isRgb ? 0xff2e97 : 0x2596ff;
      const chair = this.createGamingChair(chairColor);
      chair.position.set(0, 0, 1.12);
      unlockedGroup.add(chair);
    } else if (cfg.type === "ps5") {
      // Modern TV Console + Soundbar + Big Screen + PS5 + Coffee Table + Sofa
      const stand = new THREE.Mesh(
        new THREE.BoxGeometry(2.05, 0.52, 0.65),
        new THREE.MeshStandardMaterial({ color: 0x1e293b })
      );
      stand.position.set(0, 0.26, -0.35);
      stand.castShadow = true;
      unlockedGroup.add(stand);

      screenMat = new THREE.MeshBasicMaterial({ color: 0x00e5ff });
      const tv = new THREE.Mesh(
        new THREE.BoxGeometry(1.6, 0.92, 0.08),
        new THREE.MeshStandardMaterial({ color: 0x090d16 })
      );
      tv.position.set(0, 1.15, -0.45);
      tv.castShadow = true;
      unlockedGroup.add(tv);

      const tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 0.8), screenMat);
      tvScreen.position.set(0, 1.15, -0.4);
      unlockedGroup.add(tvScreen);

      const soundbar = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.1, 0.14),
        new THREE.MeshStandardMaterial({ color: 0x0f172a })
      );
      soundbar.position.set(-0.1, 0.58, -0.2);
      unlockedGroup.add(soundbar);

      // PS5 Console with Blue LED Glow
      const ps5 = new THREE.Mesh(
        new THREE.BoxGeometry(0.15, 0.44, 0.28),
        new THREE.MeshStandardMaterial({ color: 0xffffff })
      );
      ps5.position.set(0.82, 0.74, -0.3);
      unlockedGroup.add(ps5);

      const psLed = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, 0.38, 0.29),
        new THREE.MeshBasicMaterial({ color: 0x00a8ff })
      );
      psLed.position.set(0.82, 0.74, -0.3);
      unlockedGroup.add(psLed);

      // Small Coffee Table + 2 Gamepads
      const cTable = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.28, 0.45),
        new THREE.MeshStandardMaterial({ color: 0x334155 })
      );
      cTable.position.set(0, 0.14, 0.5);
      cTable.castShadow = true;
      unlockedGroup.add(cTable);

      [-0.22, 0.22].forEach((gx) => {
        const pad = new THREE.Mesh(
          new THREE.BoxGeometry(0.18, 0.05, 0.12),
          new THREE.MeshStandardMaterial({ color: 0xf8fafc })
        );
        pad.position.set(gx, 0.31, 0.5);
        unlockedGroup.add(pad);
      });

      // Plush Sofa with Armrests & Cushions
      const sofaMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.75 });
      const seat = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.38, 0.85), sofaMat);
      seat.position.set(0, 0.19, 1.42);
      seat.castShadow = true;
      unlockedGroup.add(seat);

      const back = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.56, 0.22), sofaMat);
      back.position.set(0, 0.52, 1.76);
      back.castShadow = true;
      unlockedGroup.add(back);

      [-0.78, 0.78].forEach((ax) => {
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.52, 0.85), sofaMat);
        arm.position.set(ax, 0.34, 1.42);
        arm.castShadow = true;
        unlockedGroup.add(arm);
      });
    } else if (cfg.type === "vr") {
      // Futuristic Glowing VR Arena Platform + Sensor Pillars
      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(1.18, 1.28, 0.16, 22),
        new THREE.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.35 })
      );
      base.position.y = 0.08;
      base.receiveShadow = true;
      unlockedGroup.add(base);

      screenMat = new THREE.MeshBasicMaterial({ color: 0xff2e97 });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.06, 10, 28), screenMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.17;
      unlockedGroup.add(ring);

      const arch = new THREE.Mesh(
        new THREE.TorusGeometry(1.16, 0.08, 10, 28, Math.PI),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3 })
      );
      arch.position.y = 0.15;
      arch.castShadow = true;
      unlockedGroup.add(arch);

      // Tracking sensor pods at sides
      [-1.12, 1.12].forEach((px) => {
        const pod = new THREE.Mesh(
          new THREE.BoxGeometry(0.16, 0.24, 0.16),
          new THREE.MeshBasicMaterial({ color: 0x00f0ff })
        );
        pod.position.set(px, 0.55, 0);
        unlockedGroup.add(pod);
      });
    }

    return { unlockedGroup, screenMat, rgbStripMat };
  },

  createGamingChair(colorHex) {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.5 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x0f172a });

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.3, 0.32, 8), dark);
    base.position.y = 0.16;
    g.add(base);

    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.12, 0.58), dark);
    seat.position.y = 0.36;
    seat.castShadow = true;
    g.add(seat);

    const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.46), mat);
    cushion.position.y = 0.43;
    g.add(cushion);

    // High Racing Backrest + Headrest Pillow
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.78, 0.12), mat);
    back.position.set(0, 0.78, 0.24);
    back.castShadow = true;
    g.add(back);

    const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.15), dark);
    pillow.position.set(0, 1.02, 0.2);
    g.add(pillow);

    // Armrests
    [-0.31, 0.31].forEach((ax) => {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.2, 0.36), dark);
      arm.position.set(ax, 0.5, 0.02);
      g.add(arm);
    });

    return g;
  },

  buildUpgradeProps(scene) {
    // 1. Detailed Split AC Unit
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

    // 2. Fiber Wi-Fi Router with Antennas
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

    // 3. Detailed Energy Drinks Vending Machine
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

    // Colorful Energy Drink Cans inside vending display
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

    // Torso
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.26, 0.31, 0.58, 12),
      new THREE.MeshStandardMaterial({
        color: shirtColor,
        roughness: isVip ? 0.28 : 0.55,
        metalness: isVip ? 0.4 : 0
      })
    );
    body.position.y = 0.46;
    body.castShadow = true;
    group.add(body);

    // Arms
    const armMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.55 });
    [-0.31, 0.31].forEach((ax) => {
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.07, 0.36, 8), armMat);
      arm.position.set(ax, 0.48, 0.04);
      arm.rotation.z = ax < 0 ? 0.18 : -0.18;
      group.add(arm);
    });

    // Legs + Sneakers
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

    // Head
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 14, 14),
      new THREE.MeshStandardMaterial({ color: 0xffd5b0, roughness: 0.6 })
    );
    head.position.y = 0.96;
    head.castShadow = true;
    group.add(head);

    // Gaming Headset + Glowing Earcups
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
        new THREE.CylinderGeometry(0.19, 0.14, 0.16, 6),
        new THREE.MeshStandardMaterial({
          color: 0xffd700,
          emissive: 0x775500,
          metalness: 0.7,
          roughness: 0.2
        })
      );
      crown.position.y = 1.32;
      group.add(crown);

      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(0.45, 0.04, 8, 24),
        new THREE.MeshBasicMaterial({ color: 0xffd700 })
      );
      halo.rotation.x = Math.PI / 2;
      halo.position.y = 0.05;
      group.add(halo);
    }

    return group;
  }
};