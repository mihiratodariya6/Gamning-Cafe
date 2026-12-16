const Renderer = {
  canvas: null,
  overlay: null,
  scene: null,
  camera: null,
  renderer: null,
  raycaster: new THREE.Raycaster(),
  pointer: new THREE.Vector2(),
  time: 0,

  baseDist: 22,
  camYaw: 0.72,
  camZoom: 1.0,
  lookX: 0.6,
  targetLookX: 0.6,

  interactables: [],
  stationViews: {},
  customerMeshes: new Map(),
  floatDomMap: new Map(),
  particles: [],
  neonMats: [],
  themeMats: {},
  neonFill: null,
  baseNeonFillHex: 0x38bdf8,

  zone2: null,
  zone2Pop: 1,
  expandTagEl: null,

  snackBar: null,
  snackPop: 1,
  snackTagEl: null,
  snackProgWrap: null,
  snackProgFill: null,

  outsideVipMesh: null,
  vipTagEl: null,

  patienceWrapEl: null,
  patienceTextEl: null,
  patienceFillEl: null,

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

    this.camera = new THREE.PerspectiveCamera(36, 1, 0.1, 160);

    this.coinGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.06, 12);
    this.coinMat = new THREE.MeshStandardMaterial({
      color: 0xffd700,
      emissive: 0x664400,
      metalness: 0.65,
      roughness: 0.25
    });
    this.sparkGeo = new THREE.BoxGeometry(0.14, 0.14, 0.14);

    this.scene.add(new THREE.HemisphereLight(0xf0f6ff, 0x3b446b, 0.95));

    const dir = new THREE.DirectionalLight(0xfff5e4, 0.95);
    dir.position.set(14, 22, 16);
    dir.castShadow = true;
    dir.shadow.mapSize.set(1024, 1024);
    dir.shadow.camera.near = 2;
    dir.shadow.camera.far = 65;
    const d = 17;
    dir.shadow.camera.left = -d;
    dir.shadow.camera.right = d;
    dir.shadow.camera.top = d;
    dir.shadow.camera.bottom = -d;
    dir.shadow.bias = -0.001;
    this.scene.add(dir);

    this.neonFill = new THREE.PointLight(0x38bdf8, 0.6, 26);
    this.neonFill.position.set(2, 4.5, -1);
    this.scene.add(this.neonFill);

    const envRes = CafeModels.buildEnvironment(this.scene);
    const shell = CafeModels.buildCafeShell(this.scene);
    this.zone2 = CafeModels.buildZone2(
      this.scene,
      this.interactables,
      shell.themeMats.wall,
      shell.themeMats.trim
    );

    this.themeMats = {
      ...envRes.themeMats,
      ...shell.themeMats,
      ...this.zone2.themeMats
    };
    this.neonMats = [...shell.neonMats, ...this.zone2.neonMats];

    this.snackBar = CafeModels.buildSnackBar(this.scene, this.interactables);
    CafeModels.buildCounter(this.scene, this.interactables);
    this.buildStations();

    const props = CafeModels.buildUpgradeProps(this.scene);
    this.propAC = props.propAC;
    this.propWifi = props.propWifi;
    this.propVending = props.propVending;

    this.buildStaffMeshes();
    this.buildOutsideVipMesh();
    this.buildOverlayWidgets();

    this.resize();
    window.addEventListener("resize", () => this.resize());
    this.syncUpgrades();
  },

  // STEP 4: Instantly transforms the entire 3D world to match the active Cafe theme!
  applyCafeTheme() {
    const cafeCfg = GameState.getActiveCafeConfig();
    if (!cafeCfg || !cafeCfg.theme) return;
    const t = cafeCfg.theme;

    document.body.style.background = t.bgCss;
    if (this.themeMats.ground) this.themeMats.ground.color.setHex(t.ground);
    if (this.themeMats.grass) this.themeMats.grass.color.setHex(t.grass);
    if (this.themeMats.floorA) this.themeMats.floorA.color.setHex(t.floorA);
    if (this.themeMats.floorB) this.themeMats.floorB.color.setHex(t.floorB);
    if (this.themeMats.z2A) this.themeMats.z2A.color.setHex(t.z2A);
    if (this.themeMats.z2B) this.themeMats.z2B.color.setHex(t.z2B);
    if (this.themeMats.carpet) this.themeMats.carpet.color.setHex(t.carpet);
    if (this.themeMats.wall) this.themeMats.wall.color.setHex(t.wall);
    if (this.themeMats.trim) this.themeMats.trim.color.setHex(t.trim);

    this.baseNeonFillHex = t.neon1;
    this.neonMats.forEach((n) => {
      n.baseHex = t[n.role] || t.neon1;
      if (!Entities.isRushActive()) {
        n.mat.color.setHex(n.baseHex);
      }
    });
  },

  buildOutsideVipMesh() {
    this.outsideVipMesh = CafeModels.buildCharacter(0xffc800, false, true);
    this.outsideVipMesh.visible = false;

    const hitBox = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 2.2, 1.5),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitBox.position.y = 0.9;
    hitBox.userData = { type: "vip" };
    this.outsideVipMesh.add(hitBox);
    this.interactables.push(hitBox);
    this.scene.add(this.outsideVipMesh);
  },

  buildOverlayWidgets() {
    this.counterTagEl = document.createElement("div");
    this.counterTagEl.className = "world-tag tag-checkin";
    this.counterTagEl.textContent = "👇 TAP CHECK IN";
    this.counterTagEl.style.display = "none";
    this.overlay.appendChild(this.counterTagEl);

    this.expandTagEl = document.createElement("div");
    this.expandTagEl.className = "world-tag tag-expand";
    this.expandTagEl.style.display = "none";
    this.overlay.appendChild(this.expandTagEl);

    this.snackTagEl = document.createElement("div");
    this.snackTagEl.className = "world-tag tag-snack";
    this.snackTagEl.style.display = "none";
    this.overlay.appendChild(this.snackTagEl);

    this.snackProgWrap = document.createElement("div");
    this.snackProgWrap.className = "world-progress";
    this.snackProgWrap.style.display = "none";
    this.snackProgFill = document.createElement("div");
    this.snackProgFill.className = "world-progress-fill";
    this.snackProgFill.style.background = "linear-gradient(90deg, #f59e0b, #fde047)";
    this.snackProgWrap.appendChild(this.snackProgFill);
    this.overlay.appendChild(this.snackProgWrap);

    this.vipTagEl = document.createElement("div");
    this.vipTagEl.className = "world-tag tag-vip-outside";
    this.vipTagEl.textContent = "👑 VIP BONUS! TAP";
    this.vipTagEl.style.display = "none";
    this.vipTagEl.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      SoundFX.unlock();
      UI.openVipModal();
    });
    this.overlay.appendChild(this.vipTagEl);

    this.patienceWrapEl = document.createElement("div");
    this.patienceWrapEl.className = "patience-wrap";
    this.patienceWrapEl.style.display = "none";

    this.patienceTextEl = document.createElement("div");
    this.patienceTextEl.className = "patience-text";
    this.patienceTextEl.textContent = "⏱️ 20s";

    const bar = document.createElement("div");
    bar.className = "patience-bar";
    this.patienceFillEl = document.createElement("div");
    this.patienceFillEl.className = "patience-fill";
    bar.appendChild(this.patienceFillEl);

    this.patienceWrapEl.appendChild(this.patienceTextEl);
    this.patienceWrapEl.appendChild(bar);
    this.overlay.appendChild(this.patienceWrapEl);
  },

  resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();

    const aspect = w / h;
    const expandedBoost = GameState.data && GameState.data.expansions.zone2 ? 1.18 : 1.0;
    const rawDist = aspect < 0.7 ? Math.min(36, 19.5 / aspect) : aspect < 1.1 ? 25.5 : 22.5;
    this.baseDist = rawDist * expandedBoost;
    this.updateCamera();
  },

  rotateCamera(deltaYaw) {
    this.camYaw = Math.max(0.25, Math.min(1.25, this.camYaw + deltaYaw));
    this.updateCamera();
  },

  zoomCamera(deltaZoom) {
    this.camZoom = Math.max(0.65, Math.min(1.5, this.camZoom + deltaZoom));
    this.updateCamera();
  },

  updateCamera() {
    const d = this.baseDist * this.camZoom;
    const horiz = d * 1.06;
    this.camera.position.set(
      this.lookX + Math.sin(this.camYaw) * horiz,
      d * 0.85,
      0.85 + Math.cos(this.camYaw) * horiz
    );
    this.camera.lookAt(this.lookX, 0.25, 0.85);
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
        life: 0.9 + Math.random() * 0.35
      });
    }
  },

  spawnBurst(x, z, colorHex = 0x22ff88, count = 12) {
    const palette =
      colorHex === "confetti"
        ? [0xff2e97, 0x00f0ff, 0x22ff88, 0xffd700, 0xa855f7]
        : [colorHex];

    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: palette[i % palette.length] });
      const mesh = new THREE.Mesh(this.sparkGeo, mat);
      mesh.position.set(x, 0.9, z);
      this.scene.add(mesh);

      const angle = Math.random() * Math.PI * 2;
      const speed = 1.5 + Math.random() * 2.6;
      this.particles.push({
        mesh,
        mat,
        vx: Math.cos(angle) * speed,
        vy: 3.0 + Math.random() * 3.0,
        vz: Math.sin(angle) * speed,
        spin: 7 + Math.random() * 7,
        life: 0.7 + Math.random() * 0.3
      });
    }
  },

  buildStations() {
    GAME_CONFIG.STATIONS.forEach((cfg) => {
      const root = new THREE.Group();
      root.position.set(cfg.x, 0, cfg.z);
      root.rotation.y = cfg.rotY;

      const lockedGroup = new THREE.Group();
      const padMat = new THREE.MeshStandardMaterial({ color: 0x16c768, transparent: true, opacity: 0.38, roughness: 0.4 });
      lockedGroup.add(CafeModels.box(1.9, 0.08, 1.5, padMat, 0, 0.04, 0));
      lockedGroup.add(CafeModels.box(2.0, 0.05, 1.6, new THREE.MeshBasicMaterial({ color: 0x22ff88, wireframe: true }), 0, 0.05, 0));
      root.add(lockedGroup);

      const built = CafeModels.buildStationMeshes(cfg);
      root.add(built.unlockedGroup);

      const hitBox = CafeModels.box(2.15, 2.2, 2.5, new THREE.MeshBasicMaterial({ visible: false }), 0, 1.0, 0.4);
      hitBox.userData = { type: "station", id: cfg.id };
      root.add(hitBox);
      this.interactables.push(hitBox);
      this.scene.add(root);

      const tagEl = document.createElement("div");
      tagEl.className = "world-tag";
      this.overlay.appendChild(tagEl);

      const playWrap = document.createElement("div");
      playWrap.className = "play-wrap";
      playWrap.style.display = "none";

      const playTimeText = document.createElement("div");
      playTimeText.className = "play-time-text";
      playTimeText.textContent = "🎮 35s";

      const progWrap = document.createElement("div");
      progWrap.className = "world-progress";
      const progFill = document.createElement("div");
      progFill.className = "world-progress-fill";
      progWrap.appendChild(progFill);

      playWrap.appendChild(playTimeText);
      playWrap.appendChild(progWrap);
      this.overlay.appendChild(playWrap);

      this.stationViews[cfg.id] = {
        cfg,
        root,
        lockedGroup,
        ...built,
        popScale: 1,
        tagEl,
        playWrap,
        playTimeText,
        progFill
      };
    });
  },

  buildStaffMeshes() {
    this.cashierMesh = CafeModels.buildCharacter(0x16c768, true, false);
    this.cashierMesh.position.set(GAME_CONFIG.CASHIER_POS.x, 0, GAME_CONFIG.CASHIER_POS.z);
    this.scene.add(this.cashierMesh);

    this.techMesh = CafeModels.buildCharacter(0x00d4ff, true, false);
    this.scene.add(this.techMesh);
  },

  triggerPop(stationId) {
    if (this.stationViews[stationId]) this.stationViews[stationId].popScale = 0.25;
  },

  triggerSnackPop() {
    this.snackPop = 0.25;
  },

  triggerZone2Pop() {
    this.zone2Pop = 0.25;
    this.resize();
  },

  syncUpgrades() {
    this.applyCafeTheme();

    const z2Unlocked = Boolean(GameState.data.expansions.zone2);
    this.zone2.lockedGroup.visible = !z2Unlocked;
    this.zone2.unlockedGroup.visible = z2Unlocked;
    this.targetLookX = z2Unlocked ? 3.1 : 1.1;

    const sbUnlocked = GameState.data.snackBarLevel > 0;
    this.snackBar.lockedGroup.visible = !sbUnlocked;
    this.snackBar.unlockedGroup.visible = sbUnlocked;

    GAME_CONFIG.STATIONS.forEach((cfg) => {
      const st = GameState.data.stations[cfg.id];
      const view = this.stationViews[cfg.id];
      const zoneOpen = GameState.isStationZoneUnlocked(cfg.id);
      view.root.visible = zoneOpen;
      view.lockedGroup.visible = zoneOpen && !st.unlocked;
      view.unlockedGroup.visible = zoneOpen && st.unlocked;
      if (st.unlocked) CafeModels.applyStationPartVisuals(view, st, cfg);
    });

    this.cashierMesh.visible = GameState.data.staff.cashier > 0;
    this.techMesh.visible = GameState.data.staff.technician > 0;
    this.propAC.visible = GameState.data.cafe.ac > 0;
    this.propWifi.visible = GameState.data.cafe.wifi > 0;
    this.propVending.visible = GameState.data.cafe.snacks > 0;
  },

  isObjectVisible(obj) {
    let curr = obj;
    while (curr) {
      if (!curr.visible) return false;
      curr = curr.parent;
    }
    return true;
  },

  pickObject(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    this.pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.interactables, false);
    for (const hit of hits) {
      if (this.isObjectVisible(hit.object)) return hit.object.userData;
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

    // Esports Rush Mode Disco Neon Lights
    const rushOn = Entities.isRushActive();
    if (rushOn) {
      this.neonMats.forEach((n) => n.mat.color.setHSL((this.time * 0.9 + n.offset) % 1, 1.0, 0.58));
      this.neonFill.color.setHSL((this.time * 0.7) % 1, 1.0, 0.58);
      this.neonFill.intensity = 1.45;
    } else {
      this.neonMats.forEach((n) => n.mat.color.setHex(n.baseHex));
      this.neonFill.color.setHex(this.baseNeonFillHex);
      this.neonFill.intensity = 0.65;
    }

    if (Math.abs(this.lookX - this.targetLookX) > 0.01) {
      this.lookX += (this.targetLookX - this.lookX) * Math.min(1, dt * 4);
      this.updateCamera();
    }

    if (this.zone2Pop < 1) {
      this.zone2Pop = Math.min(1, this.zone2Pop + dt * 3.5);
      this.zone2.unlockedGroup.scale.set(1, this.zone2Pop, 1);
    }

    if (this.snackPop < 1) {
      this.snackPop = Math.min(1, this.snackPop + dt * 4.2);
      this.snackBar.unlockedGroup.scale.setScalar(this.snackPop);
    }

    // 1. Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        if (p.mat) p.mat.dispose();
        this.particles.splice(i, 1);
        continue;
      }
      p.vy -= 12.5 * dt;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      if (p.mesh.position.y < 0.14) {
        p.mesh.position.y = 0.14;
        p.vy *= -0.45;
        p.vx *= 0.7;
        p.vz *= 0.7;
      }
      p.mesh.rotation.y += p.spin * dt;
      p.mesh.scale.setScalar(Math.min(1, p.life * 2.5));
    }

    // 2. Zone 2 Expand Tag
    if (!GameState.data.expansions.zone2) {
      const exp = GAME_CONFIG.EXPANSIONS.zone2;
      const cost = GameState.getExpansionCost("zone2");
      const pos = this.projectToScreen(exp.x, 0.75, exp.z);
      this.expandTagEl.style.display = "block";
      this.expandTagEl.style.left = pos.x + "px";
      this.expandTagEl.style.top = pos.y + "px";
      this.expandTagEl.className = "world-tag tag-expand" + (GameState.data.cash >= cost ? "" : " cant-afford");
      this.expandTagEl.textContent = `🏗️ EXPAND WING • $${GameState.formatCash(cost)}`;
    } else {
      this.expandTagEl.style.display = "none";
    }

    // 3. Coffee & Snack Bar Tag / Progress
    const sb = GAME_CONFIG.SNACK_BAR;
    if (GameState.data.snackBarLevel === 0) {
      const sbCost = GameState.getSnackBarCost();
      const pos = this.projectToScreen(sb.x, 0.6, sb.z);
      this.snackTagEl.style.display = "block";
      this.snackTagEl.style.left = pos.x + "px";
      this.snackTagEl.style.top = pos.y + "px";
      this.snackTagEl.className = "world-tag tag-snack" + (GameState.data.cash >= sbCost ? "" : " cant-afford");
      this.snackTagEl.textContent = `☕ $${GameState.formatCash(sbCost)}`;
      this.snackProgWrap.style.display = "none";
    } else {
      this.snackTagEl.style.display = "none";
      const snackCust = Entities.customers.find(
        (c) => c.id === Entities.snackBarOccupiedBy && c.state === "buying_snack"
      );
      if (snackCust) {
        const pos = this.projectToScreen(sb.standX, 1.85, sb.standZ);
        this.snackProgWrap.style.display = "block";
        this.snackProgWrap.style.left = pos.x + "px";
        this.snackProgWrap.style.top = pos.y + "px";
        this.snackProgFill.style.width = Math.min(100, (snackCust.snackProgress / sb.serveTime) * 100) + "%";
      } else {
        this.snackProgWrap.style.display = "none";
      }
    }

    // 4. Stations & Play Timers
    GAME_CONFIG.STATIONS.forEach((cfg) => {
      const st = GameState.data.stations[cfg.id];
      const view = this.stationViews[cfg.id];
      const zoneOpen = GameState.isStationZoneUnlocked(cfg.id);

      if (!zoneOpen) {
        view.tagEl.style.display = "none";
        view.playWrap.style.display = "none";
        return;
      }

      const isOccupied = Boolean(Entities.occupiedStations[cfg.id]);
      if (view.popScale < 1) {
        view.popScale = Math.min(1, view.popScale + dt * 4.2);
        view.unlockedGroup.scale.setScalar(view.popScale);
      }

      if (st.unlocked && view.screenMat) {
        if (st.needsClean) {
          view.screenMat.color.setHex(Math.sin(this.time * 12) > 0 ? 0xff2e55 : 0x550011);
        } else if (cfg.type === "rgb" || cfg.type === "streamer" || (st.parts.rig || 1) >= 4 || rushOn) {
          const hue = (this.time * (rushOn ? 0.8 : 0.25) + cfg.id * 0.2) % 1;
          view.screenMat.color.setHSL(hue, 0.95, 0.6);
          if (view.rgbStripMat) view.rgbStripMat.color.setHSL((hue + 0.3) % 1, 0.95, 0.6);
        } else {
          view.screenMat.color.setHex(isOccupied ? cfg.color : 0x1e293b);
        }
      }

      if (!st.unlocked) {
        const unlockCost = GameState.getStationUnlockCost(cfg.id);
        const pos = this.projectToScreen(cfg.x, 0.55, cfg.z);
        view.tagEl.style.display = "block";
        view.tagEl.style.left = pos.x + "px";
        view.tagEl.style.top = pos.y + "px";
        view.tagEl.className = "world-tag tag-unlock" + (GameState.data.cash >= unlockCost ? "" : " cant-afford");
        view.tagEl.textContent = `🔓 $${GameState.formatCash(unlockCost)}`;
        view.playWrap.style.display = "none";
      } else if (st.needsClean) {
        const pos = this.projectToScreen(cfg.x, 1.9, cfg.z);
        view.tagEl.style.display = "block";
        view.tagEl.style.left = pos.x + "px";
        view.tagEl.style.top = pos.y + "px";
        view.tagEl.className = "world-tag tag-alert";
        view.tagEl.textContent = "🔥 TAP TO COOL";
        view.playWrap.style.display = "none";
      } else {
        view.tagEl.style.display = "none";
        const cust = isOccupied
          ? Entities.customers.find((c) => c.id === Entities.occupiedStations[cfg.id])
          : null;
        if (cust && cust.state === "playing") {
          const pct = Math.min(100, (cust.playProgress / cust.playDuration) * 100);
          const remSecs = Math.max(1, Math.ceil(cust.playDuration - cust.playProgress));
          const pos = this.projectToScreen(cfg.seatX, 1.95, cfg.seatZ);
          view.playWrap.style.display = "flex";
          view.playWrap.style.left = pos.x + "px";
          view.playWrap.style.top = pos.y + "px";
          view.playTimeText.textContent = `🎮 ${remSecs}s`;
          view.progFill.style.width = pct + "%";
        } else {
          view.playWrap.style.display = "none";
        }
      }
    });

    // 5. Counter Patience Timer
    const frontCustomer = Entities.customers.find(
      (c) => c.state === "waiting_counter" && c.queueIndex === 0
    );
    if (frontCustomer) {
      const pPos = this.projectToScreen(frontCustomer.x, 1.75, frontCustomer.z);
      const pct = Math.max(0, (frontCustomer.patience / frontCustomer.maxPatience) * 100);
      const secs = Math.max(1, Math.ceil(frontCustomer.patience));
      this.patienceWrapEl.style.display = "flex";
      this.patienceWrapEl.style.left = pPos.x + "px";
      this.patienceWrapEl.style.top = pPos.y + "px";
      this.patienceTextEl.textContent = `⏱️ ${secs}s`;
      this.patienceFillEl.style.width = pct + "%";
      this.patienceFillEl.className =
        "patience-fill" + (secs <= 5 ? " danger" : secs <= 10 ? " warn" : "");

      if (GameState.data.staff.cashier === 0) {
        const cPos = this.projectToScreen(GAME_CONFIG.COUNTER.x, 1.95, GAME_CONFIG.COUNTER.z);
        this.counterTagEl.style.display = "block";
        this.counterTagEl.style.left = cPos.x + "px";
        this.counterTagEl.style.top = cPos.y + "px";
      } else {
        this.counterTagEl.style.display = "none";
      }
    } else {
      this.patienceWrapEl.style.display = "none";
      this.counterTagEl.style.display = "none";
    }

    // 6. Outside VIP
    const vip = Entities.outsideVip;
    if (vip) {
      this.outsideVipMesh.visible = true;
      const bob = Math.abs(Math.sin(vip.walkPhase)) * (vip.state === "waiting_outside" ? 0.08 : 0.14);
      this.outsideVipMesh.position.set(vip.x, -0.18 + bob, vip.z);
      this.outsideVipMesh.rotation.y = vip.rotY;

      if (vip.state === "waiting_outside") {
        const vPos = this.projectToScreen(vip.x, 1.7, vip.z);
        this.vipTagEl.style.display = "block";
        this.vipTagEl.style.left = vPos.x + "px";
        this.vipTagEl.style.top = vPos.y + "px";
        this.vipTagEl.textContent = `👑 VIP +$${GameState.formatCash(GameState.getVipAdReward())} • TAP`;
      } else {
        this.vipTagEl.style.display = "none";
      }
    } else {
      this.outsideVipMesh.visible = false;
      this.vipTagEl.style.display = "none";
    }

    // 7. Technician & Customers
    if (this.techMesh.visible) {
      const t = Entities.technician;
      this.techMesh.position.set(t.x, t.isMoving ? Math.abs(Math.sin(t.walkPhase)) * 0.14 : 0, t.z);
      this.techMesh.rotation.y = t.rotY;
    }

    const activeIds = new Set();
    Entities.customers.forEach((c) => {
      activeIds.add(c.id);
      let mesh = this.customerMeshes.get(c.id);
      if (!mesh) {
        mesh = CafeModels.buildCharacter(c.color, false, false);
        this.scene.add(mesh);
        this.customerMeshes.set(c.id, mesh);
      }

      let y = 0;
      if (
        c.state === "walking_to_queue" ||
        c.state === "walking_to_seat" ||
        c.state === "walking_to_snack" ||
        c.state === "leaving"
      ) {
        y = Math.abs(Math.sin(c.walkPhase)) * 0.14;
      } else if (c.state === "playing") {
        const cfg = GAME_CONFIG.STATIONS[c.stationId];
        y = cfg && cfg.type === "vr" ? 0.18 + Math.abs(Math.sin(c.walkPhase)) * 0.08 : 0.25 + Math.sin(c.walkPhase) * 0.03;
      }

      mesh.position.set(c.x, y, c.z);
      mesh.rotation.y = c.rotY;
    });

    for (const [id, mesh] of this.customerMeshes.entries()) {
      if (!activeIds.has(id)) {
        this.scene.remove(mesh);
        this.customerMeshes.delete(id);
      }
    }

    // 8. Floating Popups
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