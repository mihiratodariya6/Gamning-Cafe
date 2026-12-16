const Entities = {
  customers: [],
  floatingTexts: [],
  occupiedStations: {},
  nextId: 1,
  nextFloatId: 1,
  spawnTimer: 0.4,
  cashierTimer: 0,

  // Outside VIP Sponsor (stands outside cafe, NEVER enters queue)
  outsideVip: null,
  vipSpawnTimer: 12,
  vipModalOpen: false,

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
    this.outsideVip = null;
    this.vipSpawnTimer = 12;
    this.vipModalOpen = false;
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
      y: 1.8,
      z,
      text,
      color,
      life: 1.15,
      maxLife: 1.15
    });
  },

  getQueueCount() {
    return this.customers.filter(
      (c) => c.state === "walking_to_queue" || c.state === "waiting_counter"
    ).length;
  },

  findFreeCleanStation() {
    const free = GameState.data.stations.filter(
      (st) =>
        st.unlocked &&
        GameState.isStationZoneUnlocked(st.id) &&
        !st.needsClean &&
        !this.occupiedStations[st.id]
    );
    if (free.length === 0) return null;
    // Spread gamers across both Zone 1 & Zone 2 setups
    return free[Math.floor(Math.random() * free.length)];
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
      speed: 2.9,
      color,
      state: "walking_to_queue",
      queueIndex: qCount,
      patience: GAME_CONFIG.PATIENCE_SECONDS,
      maxPatience: GAME_CONFIG.PATIENCE_SECONDS,
      patienceActive: false,
      stationId: null,
      playProgress: 0,
      playDuration: 4.5
    });
  },

  spawnOutsideVip() {
    this.outsideVip = {
      x: GAME_CONFIG.VIP_SPAWN_POS.x,
      z: GAME_CONFIG.VIP_SPAWN_POS.z,
      tx: GAME_CONFIG.VIP_WAIT_POS.x,
      tz: GAME_CONFIG.VIP_WAIT_POS.z,
      rotY: -Math.PI / 2,
      walkPhase: 0,
      state: "walking_to_outside",
      waitTimer: GAME_CONFIG.VIP_WAIT_SECONDS
    };
    SoundFX.playVipArrive();
    this.addFloatingText(GAME_CONFIG.VIP_WAIT_POS.x, GAME_CONFIG.VIP_WAIT_POS.z, "👑 VIP OUTSIDE!", "#ffe259");
  },

  claimOutsideVipBonus() {
    if (!this.outsideVip) return 0;
    const reward = GameState.getVipAdReward();
    GameState.addCash(reward);
    GameState.save();

    SoundFX.playVipCoin();
    Renderer.spawnCoins(this.outsideVip.x, this.outsideVip.z, 16);
    Renderer.spawnBurst(this.outsideVip.x, this.outsideVip.z, "confetti", 22);
    this.addFloatingText(
      this.outsideVip.x,
      this.outsideVip.z,
      `👑 +$${GameState.formatCash(reward)} VIP!`,
      "#ffe259"
    );

    this.outsideVip.state = "leaving_outside";
    this.vipModalOpen = false;
    return reward;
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
        c.patienceActive = false;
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
        SoundFX.playError();
        const dirtyExists = GameState.data.stations.some(
          (s) => s.unlocked && GameState.isStationZoneUnlocked(s.id) && s.needsClean
        );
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
    front.patienceActive = false;
    front.playProgress = 0;
    front.playDuration = cfg.playTime;
    front.tx = cfg.seatX;
    front.tz = cfg.seatZ;

    this.advanceQueue();
    SoundFX.playCheckIn();
    this.addFloatingText(GAME_CONFIG.COUNTER.x, GAME_CONFIG.COUNTER.z, "LET'S PLAY!", "#38bdf8");
    return true;
  },

  cleanStation(stationId) {
    const st = GameState.data.stations[stationId];
    if (!st || !st.needsClean) return false;
    st.needsClean = false;
    st.sessionsSinceClean = 0;
    const cfg = GAME_CONFIG.STATIONS[stationId];
    SoundFX.playCool();
    Renderer.spawnBurst(cfg.x, cfg.z, 0x38bdf8, 10);
    this.addFloatingText(cfg.x, cfg.z, "❄️ COOLED!", "#38bdf8");
    return true;
  },

  boostStation(stationId) {
    const custId = this.occupiedStations[stationId];
    if (!custId) return false;
    const cust = this.customers.find((c) => c.id === custId && c.state === "playing");
    if (!cust) return false;

    cust.playProgress += cust.playDuration * 0.18;
    const cfg = GAME_CONFIG.STATIONS[stationId];
    SoundFX.playBoost();
    Renderer.spawnBurst(cfg.x, cfg.z, 0xff4d94, 5);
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
    // 1. Spawn regular gamers
    const wifiLvl = GameState.data.cafe.wifi;
    const zoneBonus = GameState.data.expansions.zone2 ? 0.55 : 0;
    const spawnInterval = Math.max(0.85, 3.2 - wifiLvl * 0.3 - zoneBonus);
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnCustomer();
      this.spawnTimer = spawnInterval;
    }

    // 2. Outside VIP Sponsor Logic (stands outside, NEVER joins queue)
    this.updateOutsideVip(dt);

    // 3. Auto Cashier
    const cashierLvl = GameState.data.staff.cashier;
    if (cashierLvl > 0) {
      const front = this.customers.find(
        (c) => c.state === "waiting_counter" && c.queueIndex === 0
      );
      if (front && this.findFreeCleanStation()) {
        const checkTime = Math.max(0.28, 1.5 - (cashierLvl - 1) * 0.24);
        this.cashierTimer += dt;
        if (this.cashierTimer >= checkTime) {
          this.cashierTimer = 0;
          this.checkInFrontCustomer(false);
        }
      } else {
        this.cashierTimer = 0;
      }
    }

    // 4. Auto Technician
    const techLvl = GameState.data.staff.technician;
    if (techLvl > 0) {
      this.updateTechnician(dt, techLvl);
    }

    // 5. Update Customers + 15-Second Counter Patience Rule
    for (let i = this.customers.length - 1; i >= 0; i--) {
      const c = this.customers[i];

      if (c.state === "walking_to_queue") {
        const arrived = this.moveTowards(c, c.tx, c.tz, c.speed, dt);
        if (arrived) {
          c.state = "waiting_counter";
          c.rotY = Math.PI;
          if (c.queueIndex === 0) {
            // Fresh 15-second patience timer starts ONLY at cash counter
            c.patience = GAME_CONFIG.PATIENCE_SECONDS;
            c.patienceActive = true;
          }
        }
      } else if (c.state === "waiting_counter") {
        if (c.queueIndex === 0) {
          c.patienceActive = true;
          c.patience -= dt;
          if (c.patience <= 0) {
            // 15s expired — customer leaves cafe angry!
            SoundFX.playError();
            this.addFloatingText(c.x, c.z, "😡 TOO SLOW!", "#ff4757");
            c.state = "leaving";
            c.queueIndex = -1;
            c.patienceActive = false;
            this.advanceQueue();
          }
        }
      } else if (c.state === "walking_to_seat") {
        const arrived = this.moveTowards(c, c.tx, c.tz, c.speed * 1.2, dt);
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
        const arrived = this.moveTowards(
          c,
          GAME_CONFIG.DOOR.x + 0.6,
          GAME_CONFIG.DOOR.z + 1.4,
          c.speed * 1.25,
          dt
        );
        if (arrived) {
          this.customers.splice(i, 1);
        }
      }
    }

    // 6. Update floating text
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y += 1.35 * dt;
      ft.life -= dt;
      if (ft.life <= 0) {
        this.floatingTexts.splice(i, 1);
      }
    }
  },

  updateOutsideVip(dt) {
    if (!this.outsideVip) {
      this.vipSpawnTimer -= dt;
      if (this.vipSpawnTimer <= 0) {
        this.spawnOutsideVip();
        this.vipSpawnTimer = GAME_CONFIG.VIP_SPAWN_INTERVAL;
      }
      return;
    }

    const vip = this.outsideVip;
    if (vip.state === "walking_to_outside") {
      const arrived = this.moveTowards(vip, vip.tx, vip.tz, 2.8, dt);
      if (arrived) {
        vip.state = "waiting_outside";
        vip.rotY = Math.PI; // face the cafe entrance
      }
    } else if (vip.state === "waiting_outside") {
      vip.walkPhase += dt * 5;
      if (!this.vipModalOpen) {
        vip.waitTimer -= dt;
        if (vip.waitTimer <= 0) {
          vip.state = "leaving_outside";
        }
      }
    } else if (vip.state === "leaving_outside") {
      const arrived = this.moveTowards(
        vip,
        GAME_CONFIG.VIP_SPAWN_POS.x + 2,
        GAME_CONFIG.VIP_SPAWN_POS.z,
        3.2,
        dt
      );
      if (arrived) {
        this.outsideVip = null;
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
    SoundFX.playCoin();
    Renderer.spawnCoins(cfg.x, cfg.z, snackTip ? 8 : 5);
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
        (s) =>
          s.unlocked &&
          GameState.isStationZoneUnlocked(s.id) &&
          s.needsClean &&
          !this.occupiedStations[s.id]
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
    const arrived = this.moveTowards(tech, cfg.seatX, cfg.seatZ, 3.4 + level * 0.45, dt);
    tech.isMoving = !arrived;

    if (arrived) {
      const cleanDuration = Math.max(0.32, 1.5 - (level - 1) * 0.24);
      tech.cleanTimer += dt;
      if (tech.cleanTimer >= cleanDuration) {
        this.cleanStation(st.id);
        tech.targetStationId = null;
        tech.cleanTimer = 0;
      }
    }
  }
};