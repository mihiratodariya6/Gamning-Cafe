const Renderer = {
  canvas: null,
  overlay: null,
  scene: null,
  camera: null,
  renderer: null,
  raycaster: new THREE.Raycaster(),
  pointer: new THREE.Vector2(),
  time: 0,

  baseDist: 21,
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

    this.camera = new THREE.PerspectiveCamera(36, 1, 0.1, 140);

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
    dir.position.set(12, 20, 14);
    dir.castShadow = true;
    dir.shadow.mapSize.set(1024, 1024);
    dir.shadow.camera.near = 2;
    dir.shadow.camera.far = 55;
    const d = 13.5;
    dir.shadow.camera.left = -d;
    dir.shadow.camera.right = d;
    dir.shadow.camera.top = d;
    dir.shadow.camera.bottom = -d;
    dir.shadow.bias = -0.001;
    this.scene.add(dir);

    const neonFill = new THREE.PointLight(0x38bdf8, 0.55, 18);
    neonFill.position.set(-2, 4, -2);
    this.scene.add(neonFill);

    // Build Modular 3D World & Detailed Cafe
    CafeModels.buildEnvironment(this.scene);
    CafeModels.buildCafeShell(this.scene);
    CafeModels.buildCounter(this.scene, this.interactables);
    this.buildStations();

    const props = CafeModels.buildUpgradeProps(this.scene);
    this.propAC = props.propAC;
    this.propWifi = props.propWifi;
    this.propVending = props.propVending;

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
    this.baseDist = aspect < 0.7 ? Math.min(36, 19.0 / aspect) : aspect < 1.1 ? 25.0 : 21.5;
    this.updateCamera();
  },

  rotateCamera(deltaYaw) {
    this.camYaw = Math.max(0.28, Math.min(1.25, this.camYaw + deltaYaw));
    this.updateCamera();
  },

  zoomCamera(deltaZoom) {
    this.camZoom = Math.max(0.68, Math.min(1.42, this.camZoom + deltaZoom));
    this.updateCamera();
  },

  updateCamera() {
    const d = this.baseDist * this.camZoom;
    const horiz = d * 1.06;
    this.camera.position.set(
      Math.sin(this.camYaw) * horiz,
      d * 0.85,
      Math.cos(this.camYaw) * horiz
    );
    this.camera.lookAt(0.2, 0.25, 0.85);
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

  buildStations() {
    GAME_CONFIG.STATIONS.forEach((cfg) => {
      const root = new THREE.Group();
      root.position.set(cfg.x, 0, cfg.z);
      root.rotation.y = cfg.rotY;

      // Locked Floor Pad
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

      // Detailed Unlocked Setup from CafeModels
      const built = CafeModels.buildStationMeshes(cfg);
      root.add(built.unlockedGroup);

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
        unlockedGroup: built.unlockedGroup,
        screenMat: built.screenMat,
        rgbStripMat: built.rgbStripMat,
        popScale: 1,
        tagEl,
        progWrap,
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

    // 5. Sync Customer Meshes & VIP Badges
    const activeIds = new Set();
    const activeVipIds = new Set();

    Entities.customers.forEach((c) => {
      activeIds.add(c.id);
      let mesh = this.customerMeshes.get(c.id);
      if (!mesh) {
        mesh = CafeModels.buildCharacter(c.color, false, c.isVip);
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