const Renderer = {
  canvas: null,
  overlay: null,
  scene: null,
  camera: null,
  renderer: null,
  raycaster: new THREE.Raycaster(),
  pointer: new THREE.Vector2(),
  time: 0,

  baseDist: 20,
  camYaw: 0.74,
  camZoom: 1.0,

  interactables: [],
  stationViews: {},
  customerMeshes: new Map(),
  vipDomMap: new Map(),
  floatDomMap: new Map(),
  particles: [],

  coinGeo: null,
  coinMat: null,
  sparkGeo: null,

  cashierMesh: null,
  techMesh: null,
  propAC: null,
  propWifi: null,
  propVending: null,
  counterTagEl: null,

  init(canvas) {
    this.canvas = canvas;
    this.overlay = document.getElementById("world-overlay");

    this.scene = new THREE.Scene();
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    this.camera = new THREE.PerspectiveCamera(36, 1, 0.1, 120);

    // Shared particle geometries
    this.coinGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.06, 12);
    this.coinMat = new THREE.MeshStandardMaterial({
      color: 0xffd700,
      emissive: 0x664400,
      metalness: 0.65,
      roughness: 0.25
    });
    this.sparkGeo = new THREE.BoxGeometry(0.14, 0.14, 0.14);

    // Lighting
    const hemi = new THREE.HemisphereLight(0xf0f6ff, 0x3b446b, 0.95);
    this.scene.add(hemi);

    const dir = new THREE.DirectionalLight(0xfff5e4, 0.95);
    dir.position.set(11, 18, 12);
    dir.castShadow = true;
    dir.shadow.mapSize.set(1024, 1024);
    dir.shadow.camera.near = 2;
    dir.shadow.camera.far = 45;
    const d = 9.5;
    dir.shadow.camera.left = -d;
    dir.shadow.camera.right = d;
    dir.shadow.camera.top = d;
    dir.shadow.camera.bottom = -d;
    dir.shadow.bias = -0.001;
    this.scene.add(dir);

    const neonFill = new THREE.PointLight(0x38bdf8, 0.55, 18);
    neonFill.position.set(-2, 4, -2);
    this.scene.add(neonFill);

    this.buildRoom();
    this.buildCounter();
    this.buildStations();
    this.buildProps();
    this.buildStaffMeshes();

    this.counterTagEl = document.createElement("div");
    this.counterTagEl.className = "world-tag tag-checkin";
    this.counterTagEl.textContent = "👇 TAP CHECK IN";
    this.counterTagEl.style.display = "none";
    this.overlay.appendChild(this.counterTagEl);

    this.resize();
    window.addEventListener("resize", () => this.resize());
    this.syncUpgrades();
  },

  resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();

    const aspect = w / h;
    this.baseDist = aspect < 0.7 ? Math.min(34, 17.8 / aspect) : aspect < 1.1 ? 23.5 : 19.5;
    this.updateCamera();
  },

  rotateCamera(deltaYaw) {
    this.camYaw = Math.max(0.32, Math.min(1.2, this.camYaw + deltaYaw));
    this.updateCamera();
  },

  zoomCamera(deltaZoom) {
    this.camZoom = Math.max(0.75, Math.min(1.28, this.camZoom + deltaZoom));
    this.updateCamera();
  },

  updateCamera() {
    const d = this.baseDist * this.camZoom;
    const horiz = d * 1.06;
    this.camera.position.set(
      Math.sin(this.camYaw) * horiz,
      d * 0.86,
      Math.cos(this.camYaw) * horiz
    );
    this.camera.lookAt(-0.35, 0.25, 0.35);
  },

  spawnCoins(x, z, count = 6) {
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(this.coinGeo, this.coinMat);
      mesh.position.set(x + (Math.random() - 0.5) * 0.4, 1.1, z + (Math.random() - 0.5) * 0.4);
      mesh.rotation.z = Math.PI / 2;
      this.scene.add(mesh);

      const angle = Math.random() * Math.PI * 2;
      const speed = 1.2 + Math.random() * 1.6;
      this.particles.push({
        mesh,
        vx: Math.cos(angle) * speed,
        vy: 3.8 + Math.random() * 2.2,
        vz: Math.sin(angle) * speed,
        spin: 8 + Math.random() * 6,
        life: 0.9 + Math.random() * 0.35,
        maxLife: 1.25
      });
    }
  },

  spawnBurst(x, z, colorHex = 0x22ff88, count = 12) {
    const palette = colorHex === "confetti"
      ? [0xff2e97, 0x00f0ff, 0x22ff88, 0xffd700, 0xa855f7]
      : [colorHex];

    for (let i = 0; i < count; i++) {
      const c = palette[i % palette.length];
      const mat = new THREE.MeshBasicMaterial({ color: c });
      const mesh = new THREE.Mesh(this.sparkGeo, mat);
      mesh.position.set(x, 0.9, z);
      this.scene.add(mesh);

      const angle = Math.random() * Math.PI * 2;
      const speed = 1.5 + Math.random() * 2.4;
      this.particles.push({
        mesh,
        mat,
        vx: Math.cos(angle) * speed,
        vy: 3.0 + Math.random() * 2.8,
        vz: Math.sin(angle) * speed,
        spin: 7 + Math.random() * 7,
        life: 0.65 + Math.random() * 0.3,
        maxLife: 0.95
      });
    }
  },

  buildRoom() {
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(11.4, 0.6, 12.2),
      new THREE.MeshStandardMaterial({ color: 0x1e253e, roughness: 0.7 })
    );
    base.position.set(0, -0.31, 0);
    base.receiveShadow = true;
    this.scene.add(base);

    const tileMatA = new THREE.MeshStandardMaterial({ color: 0x354063, roughness: 0.65 });
    const tileMatB = new THREE.MeshStandardMaterial({ color: 0x2c3554, roughness: 0.65 });
    const tileGeo = new THREE.BoxGeometry(1.06, 0.04, 1.06);

    for (let ix = -5; ix <= 4; ix++) {
      for (let iz = -5; iz <= 5; iz++) {
        const tile = new THREE.Mesh(tileGeo, (ix + iz) % 2 === 0 ? tileMatA : tileMatB);
        tile.position.set(ix * 1.08 + 0.54, 0, iz * 1.08);
        tile.receiveShadow = true;
        this.scene.add(tile);
      }
    }

    const carpet = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 0.05, 6.2),
      new THREE.MeshStandardMaterial({ color: 0x262f52, roughness: 0.8 })
    );
    carpet.position.set(0.1, 0.01, -0.2);
    carpet.receiveShadow = true;
    this.scene.add(carpet);

    const stripMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
    [-1.08, 1.28].forEach((sx) => {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.055, 6.2), stripMat);
      strip.position.set(sx, 0.015, -0.2);
      this.scene.add(strip);
    });

    const wallMat = new THREE.MeshStandardMaterial({ color: 0x242d4a, roughness: 0.6 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x3b4875, roughness: 0.5 });

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(11.4, 3.2, 0.35), wallMat);
    backWall.position.set(0, 1.6, -5.85);
    backWall.receiveShadow = true;
    this.scene.add(backWall);

    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.35, 3.2, 12.2), wallMat);
    leftWall.position.set(-5.55, 1.6, 0);
    leftWall.receiveShadow = true;
    this.scene.add(leftWall);

    const pinkGlow = new THREE.MeshBasicMaterial({ color: 0xff2e97 });
    const cyanGlow = new THREE.MeshBasicMaterial({ color: 0x00f0ff });

    const backNeon = new THREE.Mesh(new THREE.BoxGeometry(11.0, 0.09, 0.08), cyanGlow);
    backNeon.position.set(0, 2.95, -5.64);
    this.scene.add(backNeon);

    const leftNeon = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.09, 11.6), pinkGlow);
    leftNeon.position.set(-5.34, 2.95, 0);
    this.scene.add(leftNeon);

    const backCap = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.14, 0.42), trimMat);
    backCap.position.set(0, 3.25, -5.85);
    this.scene.add(backCap);

    const leftCap = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 12.3), trimMat);
    leftCap.position.set(-5.55, 3.25, 0);
    this.scene.add(leftCap);

    const mat = new THREE.Mesh(
      new THREE.BoxGeometry(1.7, 0.06, 1.15),
      new THREE.MeshStandardMaterial({ color: 0x16c768, roughness: 0.7 })
    );
    mat.position.set(GAME_CONFIG.DOOR.x, 0.02, GAME_CONFIG.DOOR.z);
    mat.receiveShadow = true;
    this.scene.add(mat);

    this.addPlant(4.6, -4.6);
    this.addPlant(-4.6, 4.9);
  },

  addPlant(x, z) {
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
    this.scene.add(group);
  },

  buildCounter() {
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

    const mon = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.4, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x0f172a })
    );
    mon.position.set(0.45, 1.24, -0.05);
    mon.castShadow = true;
    group.add(mon);

    const scr = new THREE.Mesh(
      new THREE.PlaneGeometry(0.46, 0.3),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    scr.position.set(0.45, 1.24, 0.0);
    group.add(scr);

    const hitBox = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 2.2, 2.5),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitBox.position.set(0.2, 1.0, 0.65);
    hitBox.userData = { type: "counter" };
    group.add(hitBox);
    this.interactables.push(hitBox);

    group.position.set(c.x, 0, c.z);
    this.scene.add(group);
  },

  buildStations() {
    GAME_CONFIG.STATIONS.forEach((cfg) => {
      const root = new THREE.Group();
      root.position.set(cfg.x, 0, cfg.z);
      root.rotation.y = cfg.rotY;

      const lockedGroup = new THREE.Group();
      const pad = new THREE.Mesh(
        new THREE.BoxGeometry(1.9, 0.08, 1.5),
        new THREE.MeshStandardMaterial({
          color: 0x16c768,
          transparent: true,
          opacity: 0.38,
          roughness: 0.4
        })
      );
      pad.position.y = 0.04;
      lockedGroup.add(pad);

      const border = new THREE.Mesh(
        new THREE.BoxGeometry(2.0, 0.05, 1.6),
        new THREE.MeshBasicMaterial({ color: 0x22ff88, wireframe: true })
      );
      border.position.y = 0.05;
      lockedGroup.add(border);
      root.add(lockedGroup);

      const unlockedGroup = new THREE.Group();
      let screenMat = null;
      let rgbStripMat = null;

      if (cfg.type === "pc" || cfg.type === "rgb") {
        const deskColor = cfg.type === "rgb" ? 0x1e1b4b : 0xf8fafc;
        const desk = new THREE.Mesh(
          new THREE.BoxGeometry(1.85, 0.78, 0.92),
          new THREE.MeshStandardMaterial({ color: deskColor, roughness: 0.45 })
        );
        desk.position.set(0, 0.39, -0.2);
        desk.castShadow = true;
        desk.receiveShadow = true;
        unlockedGroup.add(desk);

        screenMat = new THREE.MeshBasicMaterial({ color: cfg.color });
        const monCount = cfg.type === "rgb" ? 2 : 1;
        for (let m = 0; m < monCount; m++) {
          const mx = monCount === 2 ? (m === 0 ? -0.35 : 0.35) : -0.1;
          const bezel = new THREE.Mesh(
            new THREE.BoxGeometry(0.66, 0.44, 0.07),
            new THREE.MeshStandardMaterial({ color: 0x0f172a })
          );
          bezel.position.set(mx, 1.12, -0.36);
          bezel.castShadow = true;
          unlockedGroup.add(bezel);

          const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.36), screenMat);
          scr.position.set(mx, 1.12, -0.32);
          unlockedGroup.add(scr);
        }

        const tower = new THREE.Mesh(
          new THREE.BoxGeometry(0.28, 0.56, 0.48),
          new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.3 })
        );
        tower.position.set(0.72, 1.06, -0.22);
        tower.castShadow = true;
        unlockedGroup.add(tower);

        if (cfg.type === "rgb") {
          rgbStripMat = new THREE.MeshBasicMaterial({ color: 0xc084fc });
          const strip = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.07, 0.06), rgbStripMat);
          strip.position.set(0, 0.78, 0.27);
          unlockedGroup.add(strip);
        }

        const chairColor = cfg.type === "rgb" ? 0xff2e97 : 0x2596ff;
        const chair = this.createGamingChair(chairColor);
        chair.position.set(0, 0, 1.12);
        unlockedGroup.add(chair);
      } else if (cfg.type === "ps5") {
        const stand = new THREE.Mesh(
          new THREE.BoxGeometry(2.0, 0.55, 0.65),
          new THREE.MeshStandardMaterial({ color: 0x1e293b })
        );
        stand.position.set(0, 0.275, -0.35);
        stand.castShadow = true;
        unlockedGroup.add(stand);

        screenMat = new THREE.MeshBasicMaterial({ color: 0x00e5ff });
        const tv = new THREE.Mesh(
          new THREE.BoxGeometry(1.55, 0.9, 0.08),
          new THREE.MeshStandardMaterial({ color: 0x090d16 })
        );
        tv.position.set(0, 1.15, -0.45);
        tv.castShadow = true;
        unlockedGroup.add(tv);

        const tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 0.78), screenMat);
        tvScreen.position.set(0, 1.15, -0.40);
        unlockedGroup.add(tvScreen);

        const ps5 = new THREE.Mesh(
          new THREE.BoxGeometry(0.14, 0.42, 0.26),
          new THREE.MeshStandardMaterial({ color: 0xffffff })
        );
        ps5.position.set(0.82, 0.76, -0.3);
        unlockedGroup.add(ps5);

        const sofaMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.75 });
        const seat = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.4, 0.85), sofaMat);
        seat.position.set(0, 0.2, 1.38);
        seat.castShadow = true;
        unlockedGroup.add(seat);

        const back = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.55, 0.22), sofaMat);
        back.position.set(0, 0.52, 1.72);
        back.castShadow = true;
        unlockedGroup.add(back);
      } else if (cfg.type === "vr") {
        const base = new THREE.Mesh(
          new THREE.CylinderGeometry(1.15, 1.25, 0.16, 20),
          new THREE.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.35 })
        );
        base.position.y = 0.08;
        base.receiveShadow = true;
        unlockedGroup.add(base);

        screenMat = new THREE.MeshBasicMaterial({ color: 0xff2e97 });
        const ring = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.06, 10, 28), screenMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 0.17;
        unlockedGroup.add(ring);

        const arch = new THREE.Mesh(
          new THREE.TorusGeometry(1.15, 0.07, 10, 28, Math.PI),
          new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3 })
        );
        arch.position.y = 0.15;
        arch.castShadow = true;
        unlockedGroup.add(arch);
      }

      root.add(unlockedGroup);

      const hitBox = new THREE.Mesh(
        new THREE.BoxGeometry(2.15, 2.2, 2.5),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hitBox.position.set(0, 1.0, 0.4);
      hitBox.userData = { type: "station", id: cfg.id };
      root.add(hitBox);
      this.interactables.push(hitBox);

      this.scene.add(root);

      const tagEl = document.createElement("div");
      tagEl.className = "world-tag";
      this.overlay.appendChild(tagEl);

      const progWrap = document.createElement("div");
      progWrap.className = "world-progress";
      progWrap.style.display = "none";
      const progFill = document.createElement("div");
      progFill.className = "world-progress-fill";
      progWrap.appendChild(progFill);
      this.overlay.appendChild(progWrap);

      this.stationViews[cfg.id] = {
        cfg,
        root,
        lockedGroup,
        unlockedGroup,
        screenMat,
        rgbStripMat,
        popScale: 1,
        tagEl,
        progWrap,
        progFill
      };
    });
  },

  createGamingChair(colorHex) {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.55 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x1e293b });

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.28, 0.34, 8), dark);
    base.position.y = 0.17;
    g.add(base);

    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.12, 0.58), mat);
    seat.position.y = 0.38;
    seat.castShadow = true;
    g.add(seat);

    const back = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.72, 0.12), mat);
    back.position.set(0, 0.76, 0.24);
    back.castShadow = true;
    g.add(back);

    return g;
  },

  buildProps() {
    this.propAC = new THREE.Group();
    const acBody = new THREE.Mesh(
      new THREE.BoxGeometry(1.7, 0.45, 0.36),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 })
    );
    acBody.castShadow = true;
    this.propAC.add(acBody);
    const acVent = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 0.08, 0.05),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    acVent.position.set(0, -0.1, 0.18);
    this.propAC.add(acVent);
    this.propAC.position.set(0.4, 2.35, -5.5);
    this.scene.add(this.propAC);

    this.propWifi = new THREE.Group();
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.18, 0.58),
      new THREE.MeshStandardMaterial({ color: 0x0f172a })
    );
    this.propWifi.add(box);
    const led = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.05, 0.36),
      new THREE.MeshBasicMaterial({ color: 0x22ff88 })
    );
    led.position.set(0.14, 0, 0);
    this.propWifi.add(led);
    this.propWifi.position.set(-5.25, 2.0, -2.7);
    this.scene.add(this.propWifi);

    this.propVending = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 1.95, 1.15),
      new THREE.MeshStandardMaterial({ color: 0xff2e63, roughness: 0.35 })
    );
    body.position.y = 0.98;
    body.castShadow = true;
    this.propVending.add(body);

    const glass = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 1.15, 0.85),
      new THREE.MeshBasicMaterial({ color: 0xa5f3fc })
    );
    glass.position.set(0.46, 1.18, 0);
    this.propVending.add(glass);

    this.propVending.position.set(-4.6, 0, 3.65);
    this.scene.add(this.propVending);
  },

  buildStaffMeshes() {
    this.cashierMesh = this.createCharacterMesh(0x16c768, true, false);
    this.cashierMesh.position.set(GAME_CONFIG.CASHIER_POS.x, 0, GAME_CONFIG.CASHIER_POS.z);
    this.scene.add(this.cashierMesh);

    this.techMesh = this.createCharacterMesh(0x00d4ff, true, false);
    this.scene.add(this.techMesh);
  },

  createCharacterMesh(shirtColor, isStaff = false, isVip = false) {
    const group = new THREE.Group();

    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.26, 0.32, 0.62, 12),
      new THREE.MeshStandardMaterial({
        color: shirtColor,
        roughness: isVip ? 0.3 : 0.55,
        metalness: isVip ? 0.4 : 0
      })
    );
    body.position.y = 0.45;
    body.castShadow = true;
    group.add(body);

    const legMat = new THREE.MeshStandardMaterial({ color: 0x1e293b });
    const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.24, 8), legMat);
    legL.position.set(-0.11, 0.12, 0);
    group.add(legL);

    const legR = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.24, 8), legMat);
    legR.position.set(0.11, 0.12, 0);
    group.add(legR);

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

    const earMat = new THREE.MeshBasicMaterial({ color: isVip ? 0xffd700 : isStaff ? 0xfacc15 : 0x00f0ff });
    [-0.27, 0.27].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), earMat);
      ear.position.set(ex, 0.96, 0);
      group.add(ear);
    });

    if (isVip) {
      // Golden Crown
      const crown = new THREE.Mesh(
        new THREE.CylinderGeometry(0.19, 0.14, 0.16, 6),
        new THREE.MeshStandardMaterial({ color: 0xffd700, emissive: 0x775500, metalness: 0.7, roughness: 0.2 })
      );
      crown.position.y = 1.32;
      group.add(crown);

      // Glowing Golden Floor Halo
      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(0.45, 0.04, 8, 24),
        new THREE.MeshBasicMaterial({ color: 0xffd700 })
      );
      halo.rotation.x = Math.PI / 2;
      halo.position.y = 0.05;
      group.add(halo);
    }

    return group;
  },

  triggerPop(stationId) {
    const view = this.stationViews[stationId];
    if (view) view.popScale = 0.2;
  },

  syncUpgrades() {
    GAME_CONFIG.STATIONS.forEach((cfg) => {
      const st = GameState.data.stations[cfg.id];
      const view = this.stationViews[cfg.id];
      view.lockedGroup.visible = !st.unlocked;
      view.unlockedGroup.visible = st.unlocked;
    });

    this.cashierMesh.visible = GameState.data.staff.cashier > 0;
    this.techMesh.visible = GameState.data.staff.technician > 0;

    this.propAC.visible = GameState.data.cafe.ac > 0;
    this.propWifi.visible = GameState.data.cafe.wifi > 0;
    this.propVending.visible = GameState.data.cafe.snacks > 0;
  },

  pickObject(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    this.pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.interactables, false);
    if (hits.length > 0) {
      return hits[0].object.userData;
    }
    return null;
  },

  projectToScreen(x, y, z) {
    const v = new THREE.Vector3(x, y, z);
    v.project(this.camera);
    return {
      x: (v.x * 0.5 + 0.5) * window.innerWidth,
      y: (-v.y * 0.5 + 0.5) * window.innerHeight
    };
  },

  draw(dt) {
    this.time += dt;

    // 1. Update 3D Coins & Particle Bursts
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        if (p.mat) p.mat.dispose();
        this.particles.splice(i, 1);
        continue;
      }
      p.vy -= 12.5 * dt; // gravity
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      if (p.mesh.position.y < 0.14) {
        p.mesh.position.y = 0.14;
        p.vy *= -0.45; // bounce!
        p.vx *= 0.7;
        p.vz *= 0.7;
      }
      p.mesh.rotation.y += p.spin * dt;
      const scale = Math.min(1, p.life * 2.5);
      p.mesh.scale.setScalar(scale);
    }

    // 2. Animate Stations & Labels
    GAME_CONFIG.STATIONS.forEach((cfg) => {
      const st = GameState.data.stations[cfg.id];
      const view = this.stationViews[cfg.id];
      const isOccupied = Boolean(Entities.occupiedStations[cfg.id]);

      if (view.popScale < 1) {
        view.popScale = Math.min(1, view.popScale + dt * 4.2);
        const s = view.popScale;
        view.unlockedGroup.scale.set(s, s, s);
      }

      if (st.unlocked && view.screenMat) {
        if (st.needsClean) {
          view.screenMat.color.setHex(Math.sin(this.time * 12) > 0 ? 0xff2e55 : 0x550011);
        } else if (cfg.type === "rgb") {
          const hue = ((this.time * 0.25) + cfg.id * 0.2) % 1;
          view.screenMat.color.setHSL(hue, 0.95, 0.6);
          if (view.rgbStripMat) view.rgbStripMat.color.setHSL((hue + 0.3) % 1, 0.95, 0.6);
        } else {
          view.screenMat.color.setHex(isOccupied ? cfg.color : 0x1e293b);
        }
      }

      if (!st.unlocked) {
        const pos = this.projectToScreen(cfg.x, 0.55, cfg.z);
        view.tagEl.style.display = "block";
        view.tagEl.style.left = pos.x + "px";
        view.tagEl.style.top = pos.y + "px";
        const canAfford = GameState.data.cash >= cfg.unlockCost;
        view.tagEl.className = "world-tag tag-unlock" + (canAfford ? "" : " cant-afford");
        view.tagEl.textContent = `🔓 $${GameState.formatCash(cfg.unlockCost)}`;
        view.progWrap.style.display = "none";
      } else if (st.needsClean) {
        const pos = this.projectToScreen(cfg.x, 1.9, cfg.z);
        view.tagEl.style.display = "block";
        view.tagEl.style.left = pos.x + "px";
        view.tagEl.style.top = pos.y + "px";
        view.tagEl.className = "world-tag tag-alert";
        view.tagEl.textContent = "🔥 TAP TO COOL";
        view.progWrap.style.display = "none";
      } else {
        view.tagEl.style.display = "none";
        if (isOccupied) {
          const cust = Entities.customers.find((c) => c.id === Entities.occupiedStations[cfg.id]);
          if (cust && cust.state === "playing") {
            const pct = Math.min(100, (cust.playProgress / cust.playDuration) * 100);
            const pos = this.projectToScreen(cfg.seatX, 1.9, cfg.seatZ);
            view.progWrap.style.display = "block";
            view.progWrap.style.left = pos.x + "px";
            view.progWrap.style.top = pos.y + "px";
            view.progFill.style.width = pct + "%";
          } else {
            view.progWrap.style.display = "none";
          }
        } else {
          view.progWrap.style.display = "none";
        }
      }
    });

    // 3. Counter Check-In Alert Tag
    const frontWaiting = Entities.customers.some(
      (c) => c.state === "waiting_counter" && c.queueIndex === 0
    );
    if (frontWaiting && GameState.data.staff.cashier === 0) {
      const pos = this.projectToScreen(GAME_CONFIG.COUNTER.x, 1.95, GAME_CONFIG.COUNTER.z);
      this.counterTagEl.style.display = "block";
      this.counterTagEl.style.left = pos.x + "px";
      this.counterTagEl.style.top = pos.y + "px";
    } else {
      this.counterTagEl.style.display = "none";
    }

    // 4. Sync Technician Mesh
    if (this.techMesh.visible) {
      const t = Entities.technician;
      const bob = t.isMoving ? Math.abs(Math.sin(t.walkPhase)) * 0.14 : 0;
      this.techMesh.position.set(t.x, bob, t.z);
      this.techMesh.rotation.y = t.rotY;
    }

    // 5. Sync Customer 3D Meshes & VIP Badges
    const activeIds = new Set();
    const activeVipIds = new Set();

    Entities.customers.forEach((c) => {
      activeIds.add(c.id);
      let mesh = this.customerMeshes.get(c.id);
      if (!mesh) {
        mesh = this.createCharacterMesh(c.color, false, c.isVip);
        this.scene.add(mesh);
        this.customerMeshes.set(c.id, mesh);
      }

      let y = 0;
      if (c.state === "walking_to_queue" || c.state === "walking_to_seat" || c.state === "leaving") {
        y = Math.abs(Math.sin(c.walkPhase)) * 0.14;
      } else if (c.state === "playing") {
        const cfg = GAME_CONFIG.STATIONS[c.stationId];
        y = cfg && cfg.type === "vr" ? 0.18 + Math.abs(Math.sin(c.walkPhase)) * 0.08 : 0.25 + Math.sin(c.walkPhase) * 0.03;
      }

      mesh.position.set(c.x, y, c.z);
      mesh.rotation.y = c.rotY;

      if (c.isVip && c.state !== "leaving" && c.state !== "playing") {
        activeVipIds.add(c.id);
        let tag = this.vipDomMap.get(c.id);
        if (!tag) {
          tag = document.createElement("div");
          tag.className = "world-tag tag-vip";
          tag.textContent = "👑 VIP 3x";
          this.overlay.appendChild(tag);
          this.vipDomMap.set(c.id, tag);
        }
        const pos = this.projectToScreen(c.x, y + 1.65, c.z);
        tag.style.left = pos.x + "px";
        tag.style.top = pos.y + "px";
      }
    });

    for (const [id, mesh] of this.customerMeshes.entries()) {
      if (!activeIds.has(id)) {
        this.scene.remove(mesh);
        this.customerMeshes.delete(id);
      }
    }

    for (const [id, el] of this.vipDomMap.entries()) {
      if (!activeVipIds.has(id)) {
        el.remove();
        this.vipDomMap.delete(id);
      }
    }

    // 6. Sync Floating Popups
    const activeFloatIds = new Set();
    Entities.floatingTexts.forEach((ft) => {
      activeFloatIds.add(ft.id);
      let el = this.floatDomMap.get(ft.id);
      if (!el) {
        el = document.createElement("div");
        el.className = "float-pop";
        el.textContent = ft.text;
        el.style.color = ft.color;
        this.overlay.appendChild(el);
        this.floatDomMap.set(ft.id, el);
      }
      const pos = this.projectToScreen(ft.x, ft.y, ft.z);
      el.style.left = pos.x + "px";
      el.style.top = pos.y + "px";
      el.style.opacity = Math.max(0, ft.life / ft.maxLife);
    });

    for (const [id, el] of this.floatDomMap.entries()) {
      if (!activeFloatIds.has(id)) {
        el.remove();
        this.floatDomMap.delete(id);
      }
    }

    this.renderer.render(this.scene, this.camera);
  }
};