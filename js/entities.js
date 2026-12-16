const Entities = {
  customers: [],
  floatingTexts: [],
  occupiedStations: {}, // stationId -> customerId
  nextId: 1,
  spawnTimer: 0.6,
  cashierTimer: 0,

  technician: {
    x: 200,
    y: 260,
    targetStationId: null,
    cleanTimer: 0
  },

  SHIRT_COLORS: ["#ff4d6d", "#00d4ff", "#ffb703", "#8338ec", "#06d6a0", "#fb8500"],

  reset() {
    this.customers = [];
    this.floatingTexts = [];
    this.occupiedStations = {};
    this.spawnTimer = 0.5;
    this.cashierTimer = 0;
    this.technician = { x: 200, y: 260, targetStationId: null, cleanTimer: 0 };
  },

  addFloatingText(x, y, text, color = "#22ff88") {
    this.floatingTexts.push({
      x,
      y,
      text,
      color,
      life: 1.0,
      maxLife: 1.0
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
      y: GAME_CONFIG.DOOR.y,
      tx: spot.x,
      ty: spot.y,
      speed: 95,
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
      c.ty = spot.y;
      if (c.state === "waiting_counter" && idx > 0) {
        c.state = "walking_to_queue";
      }
      if (Math.hypot(c.tx - c.x, c.ty - c.y) > 4) {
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
          GAME_CONFIG.COUNTER.y - 18,
          dirtyExists ? "Clean red PC!" : "All seats full!",
          "#ffcc33"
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

    // Seat position slightly towards center aisle
    const seatOffsetX = cfg.x < 200 ? 34 : -34;
    front.tx = cfg.x + seatOffsetX;
    front.ty = cfg.y;

    this.advanceQueue();
    this.addFloatingText(GAME_CONFIG.COUNTER.x, GAME_CONFIG.COUNTER.y - 20, "GO PLAY!", "#00f0ff");
    return true;
  },

  cleanStation(stationId) {
    const st = GameState.data.stations[stationId];
    if (!st || !st.needsClean) return false;
    st.needsClean = false;
    st.sessionsSinceClean = 0;
    const cfg = GAME_CONFIG.STATIONS[stationId];
    this.addFloatingText(cfg.x, cfg.y - 22, "COOLED!", "#00f0ff");
    return true;
  },

  boostStation(stationId) {
    const custId = this.occupiedStations[stationId];
    if (!custId) return false;
    const cust = this.customers.find((c) => c.id === custId && c.state === "playing");
    if (!cust) return false;

    cust.playProgress += cust.playDuration * 0.16;
    const cfg = GAME_CONFIG.STATIONS[stationId];
    this.addFloatingText(cfg.x, cfg.y - 24, "BOOST!", "#ff2e97");
    return true;
  },

  moveTowards(obj, tx, ty, speed, dt) {
    const dx = tx - obj.x;
    const dy = ty - obj.y;
    const dist = Math.hypot(dx, dy);
    if (dist <= speed * dt || dist < 1) {
      obj.x = tx;
      obj.y = ty;
      return true;
    }
    obj.x += (dx / dist) * speed * dt;
    obj.y += (dy / dist) * speed * dt;
    return false;
  },

  update(dt) {
    // 1. Spawn customers based on Wi-Fi level
    const wifiLvl = GameState.data.cafe.wifi;
    const spawnInterval = Math.max(1.2, 3.6 - wifiLvl * 0.38);
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnCustomer();
      this.spawnTimer = spawnInterval;
    }

    // 2. Auto Cashier logic
    const cashierLvl = GameState.data.staff.cashier;
    if (cashierLvl > 0) {
      const front = this.customers.find(
        (c) => c.state === "waiting_counter" && c.queueIndex === 0
      );
      if (front && this.findFreeCleanStation()) {
        const checkTime = Math.max(0.35, 1.6 - (cashierLvl - 1) * 0.28);
        this.cashierTimer += dt;
        if (this.cashierTimer >= checkTime) {
          this.cashierTimer = 0;
          this.checkInFrontCustomer(false);
        }
      } else {
        this.cashierTimer = 0;
      }
    }

    // 3. Auto Technician logic
    const techLvl = GameState.data.staff.technician;
    if (techLvl > 0) {
      this.updateTechnician(dt, techLvl);
    }

    // 4. Update customers
    for (let i = this.customers.length - 1; i >= 0; i--) {
      const c = this.customers[i];

      if (c.state === "walking_to_queue") {
        const arrived = this.moveTowards(c, c.tx, c.ty, c.speed, dt);
        if (arrived) {
          c.state = "waiting_counter";
        }
      } else if (c.state === "walking_to_seat") {
        const arrived = this.moveTowards(c, c.tx, c.ty, c.speed * 1.15, dt);
        if (arrived) {
          c.state = "playing";
        }
      } else if (c.state === "playing") {
        c.playProgress += dt;
        if (c.playProgress >= c.playDuration) {
          this.finishSession(c);
        }
      } else if (c.state === "leaving") {
        const arrived = this.moveTowards(c, GAME_CONFIG.DOOR.x, GAME_CONFIG.DOOR.y + 20, c.speed * 1.2, dt);
        if (arrived) {
          this.customers.splice(i, 1);
        }
      }
    }

    // 5. Update floating text
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y -= 32 * dt;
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
      cfg.y - 20,
      snackTip ? `+${GameState.formatCash(payout)} TIP!` : `+${GameState.formatCash(payout)}`,
      snackTip ? "#ffcc33" : "#22ff88"
    );

    // Every 3 sessions, setup overheats / needs cleaning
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
        this.moveTowards(tech, 200, 260, 75, dt);
        return;
      }
    }

    const st = GameState.data.stations[tech.targetStationId];
    if (!st || !st.needsClean) {
      tech.targetStationId = null;
      return;
    }

    const cfg = GAME_CONFIG.STATIONS[st.id];
    const targetX = cfg.x < 200 ? cfg.x + 42 : cfg.x - 42;
    const arrived = this.moveTowards(tech, targetX, cfg.y, 110 + level * 15, dt);

    if (arrived) {
      const cleanDuration = Math.max(0.4, 1.8 - (level - 1) * 0.3);
      tech.cleanTimer += dt;
      if (tech.cleanTimer >= cleanDuration) {
        this.cleanStation(st.id);
        tech.targetStationId = null;
        tech.cleanTimer = 0;
      }
    }
  }
};