const Entities = {
  customers: [],
  floatingTexts: [],
  occupiedStations: {},
  nextId: 1,
  nextFloatId: 1,
  spawnTimer: 0.4,
  cashierTimer: 0,

  technician: {
    x: 0.6,
    z: 0.7,
    rotY: 0,
    walkPhase: 0,
    isMoving: false,
    targetStationId: null,
    cleanTimer: 0
  },

  SHIRT_COLORS: [0xff4d6d, 0x00b4d8, 0xffb703, 0x8338ec, 0x06d6a0, 0xfb8500, 0xec4899],

  reset() {
    this.customers = [];
    this.floatingTexts = [];
    this.occupiedStations = {};
    this.spawnTimer = 0.4;
    this.cashierTimer = 0;
    this.technician = {
      x: 0.6,
      z: 0.7,
      rotY: 0,
      walkPhase: 0,
      isMoving: false,
      targetStationId: null,
      cleanTimer: 0
    };
  },

  addFloatingText(x, z, text, color = "#22ff88") {
    this.floatingTexts.push({
      id: this.nextFloatId++,
      x,
      y: 1.7,
      z,
      text,
      color,
      life: 1.05,
      maxLife: 1.05
    });
  },

  getQueueCount() {
    return this.customers.filter(
      (c) => c.state === "walking_to_queue" || c.state === "waiting_counter"
    ).length;
  },

  findFreeCleanStation() {
    for (const st of GameState.data.stations) {
      if (st.unlocked && !st.needsClean && !this.occupiedStations[st.id]) {
        return st;
      }
    }
    return null;
  },

  spawnCustomer() {
    const qCount = this.getQueueCount();
    if (qCount >= GAME_CONFIG.MAX_QUEUE) return;

    const spot = GAME_CONFIG.QUEUE_SPOTS[qCount];
    const color = this.SHIRT_COLORS[Math.floor(Math.random() * this.SHIRT_COLORS.length)];

    this.customers.push({
      id: this.nextId++,
      x: GAME_CONFIG.DOOR.x,
      z: GAME_CONFIG.DOOR.z,
      tx: spot.x,
      tz: spot.z,
      rotY: -Math.PI / 2,
      walkPhase: Math.random() * 6,
      speed: 2.8,
      color,
      state: "walking_to_queue",
      queueIndex: qCount,
      stationId: null,
      playProgress: 0,
      playDuration: 4.5
    });
  },

  advanceQueue() {
    const queued = this.customers
      .filter((c) => c.state === "walking_to_queue" || c.state === "waiting_counter")
      .sort((a, b) => a.queueIndex - b.queueIndex);

    queued.forEach((c, idx) => {
      c.queueIndex = idx;
      const spot = GAME_CONFIG.QUEUE_SPOTS[idx];
      c.tx = spot.x;
      c.tz = spot.z;
      if (Math.hypot(c.tx - c.x, c.tz - c.z) > 0.08) {
        c.state = "walking_to_queue";
      }
    });
  },

  checkInFrontCustomer(fromManualTap = false) {
    const front = this.customers.find(
      (c) => c.state === "waiting_counter" && c.queueIndex === 0
    );
    if (!front) return false;

    const freeStation = this.findFreeCleanStation();
    if (!freeStation) {
      if (fromManualTap) {
        const dirtyExists = GameState.data.stations.some((s) => s.unlocked && s.needsClean);
        this.addFloatingText(
          GAME_CONFIG.COUNTER.x,
          GAME_CONFIG.COUNTER.z,
          dirtyExists ? "Cool red PC!" : "All seats full!",
          "#ffd166"
        );
      }
      return false;
    }

    const cfg = GAME_CONFIG.STATIONS[freeStation.id];
    this.occupiedStations[freeStation.id] = front.id;
    front.stationId = freeStation.id;
    front.state = "walking_to_seat";
    front.queueIndex = -1;
    front.playProgress = 0;
    front.playDuration = cfg.playTime;
    front.tx = cfg.seatX;
    front.tz = cfg.seatZ;

    this.advanceQueue();
    this.addFloatingText(GAME_CONFIG.COUNTER.x, GAME_CONFIG.COUNTER.z, "LET'S PLAY!", "#38bdf8");
    return true;
  },

  cleanStation(stationId) {
    const st = GameState.data.stations[stationId];
    if (!st || !st.needsClean) return false;
    st.needsClean = false;
    st.sessionsSinceClean = 0;
    const cfg = GAME_CONFIG.STATIONS[stationId];
    this.addFloatingText(cfg.x, cfg.z, "COOLED!", "#38bdf8");
    return true;
  },

  boostStation(stationId) {
    const custId = this.occupiedStations[stationId];
    if (!custId) return false;
    const cust = this.customers.find((c) => c.id === custId && c.state === "playing");
    if (!cust) return false;

    cust.playProgress += cust.playDuration * 0.18;
    const cfg = GAME_CONFIG.STATIONS[stationId];
    this.addFloatingText(cfg.x, cfg.z, "⚡ BOOST!", "#ff4d94");
    return true;
  },

  moveTowards(obj, tx, tz, speed, dt) {
    const dx = tx - obj.x;
    const dz = tz - obj.z;
    const dist = Math.hypot(dx, dz);
    if (dist > 0.02) {
      obj.rotY = Math.atan2(dx, dz);
    }
    if (dist <= speed * dt || dist < 0.05) {
      obj.x = tx;
      obj.z = tz;
      return true;
    }
    obj.x += (dx / dist) * speed * dt;
    obj.z += (dz / dist) * speed * dt;
    obj.walkPhase += dt * 13;
    return false;
  },

  update(dt) {
    // 1. Spawn gamers
    const wifiLvl = GameState.data.cafe.wifi;
    const spawnInterval = Math.max(1.1, 3.3 - wifiLvl * 0.36);
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnCustomer();
      this.spawnTimer = spawnInterval;
    }

    // 2. Auto Cashier
    const cashierLvl = GameState.data.staff.cashier;
    if (cashierLvl > 0) {
      const front = this.customers.find(
        (c) => c.state === "waiting_counter" && c.queueIndex === 0
      );
      if (front && this.findFreeCleanStation()) {
        const checkTime = Math.max(0.32, 1.5 - (cashierLvl - 1) * 0.26);
        this.cashierTimer += dt;
        if (this.cashierTimer >= checkTime) {
          this.cashierTimer = 0;
          this.checkInFrontCustomer(false);
        }
      } else {
        this.cashierTimer = 0;
      }
    }

    // 3. Auto Technician
    const techLvl = GameState.data.staff.technician;
    if (techLvl > 0) {
      this.updateTechnician(dt, techLvl);
    }

    // 4. Update customers
    for (let i = this.customers.length - 1; i >= 0; i--) {
      const c = this.customers[i];

      if (c.state === "walking_to_queue") {
        const arrived = this.moveTowards(c, c.tx, c.tz, c.speed, dt);
        if (arrived) {
          c.state = "waiting_counter";
          c.rotY = Math.PI; // face counter
        }
      } else if (c.state === "walking_to_seat") {
        const arrived = this.moveTowards(c, c.tx, c.tz, c.speed * 1.15, dt);
        if (arrived) {
          const cfg = GAME_CONFIG.STATIONS[c.stationId];
          c.state = "playing";
          c.rotY = cfg.sitRotY;
        }
      } else if (c.state === "playing") {
        c.playProgress += dt;
        c.walkPhase += dt * 7;
        if (c.playProgress >= c.playDuration) {
          this.finishSession(c);
        }
      } else if (c.state === "leaving") {
        const arrived = this.moveTowards(c, GAME_CONFIG.DOOR.x + 0.8, GAME_CONFIG.DOOR.z + 0.6, c.speed * 1.2, dt);
        if (arrived) {
          this.customers.splice(i, 1);
        }
      }
    }

    // 5. Update floating text
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y += 1.35 * dt;
      ft.life -= dt;
      if (ft.life <= 0) {
        this.floatingTexts.splice(i, 1);
      }
    }
  },

  finishSession(customer) {
    const stId = customer.stationId;
    const st = GameState.data.stations[stId];
    const cfg = GAME_CONFIG.STATIONS[stId];

    let payout = GameState.getStationIncome(stId);
    const snacksLvl = GameState.data.cafe.snacks;
    let snackTip = false;

    if (snacksLvl > 0) {
      const chance = Math.min(0.75, 0.15 + snacksLvl * 0.12);
      if (Math.random() < chance) {
        payout = Math.round(payout * 1.5);
        snackTip = true;
      }
    }

    GameState.addCash(payout);
    this.addFloatingText(
      cfg.x,
      cfg.z,
      snackTip ? `+$${GameState.formatCash(payout)} TIP!` : `+$${GameState.formatCash(payout)}`,
      snackTip ? "#ffd166" : "#22ff88"
    );

    st.sessionsSinceClean += 1;
    if (st.sessionsSinceClean >= 3) {
      st.needsClean = true;
    }

    delete this.occupiedStations[stId];
    customer.stationId = null;
    customer.state = "leaving";
  },

  updateTechnician(dt, level) {
    const tech = this.technician;
    if (tech.targetStationId === null) {
      const dirty = GameState.data.stations.find(
        (s) => s.unlocked && s.needsClean && !this.occupiedStations[s.id]
      );
      if (dirty) {
        tech.targetStationId = dirty.id;
        tech.cleanTimer = 0;
      } else {
        tech.isMoving = !this.moveTowards(tech, 0.6, 0.7, 2.2, dt);
        return;
      }
    }

    const st = GameState.data.stations[tech.targetStationId];
    if (!st || !st.needsClean) {
      tech.targetStationId = null;
      return;
    }

    const cfg = GAME_CONFIG.STATIONS[st.id];
    const arrived = this.moveTowards(tech, cfg.seatX, cfg.seatZ, 3.2 + level * 0.4, dt);
    tech.isMoving = !arrived;

    if (arrived) {
      const cleanDuration = Math.max(0.35, 1.6 - (level - 1) * 0.28);
      tech.cleanTimer += dt;
      if (tech.cleanTimer >= cleanDuration) {
        this.cleanStation(st.id);
        tech.targetStationId = null;
        tech.cleanTimer = 0;
      }
    }
  }
};