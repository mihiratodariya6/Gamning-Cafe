const Entities = {
  customers: [],
  floatingTexts: [],
  occupiedStations: {},
  snackBarOccupiedBy: null,
  nextId: 1,
  nextFloatId: 1,
  spawnTimer: 0.4,
  cashierTimer: 0,
  rushTimer: 0,

  outsideVip: null,
  vipSpawnTimer: 16,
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
    this.snackBarOccupiedBy = null;
    this.rushTimer = 0;
    this.spawnTimer = 0.4;
    this.cashierTimer = 0;
    this.outsideVip = null;
    this.vipSpawnTimer = 16;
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

  isRushActive() {
    return this.rushTimer > 0;
  },

  activateRush() {
    if (this.rushTimer > 0 || GameState.data.hype < 100) return false;
    GameState.data.hype = 0;
    GameState.data.stats.rushesUsed += 1;
    GameState.save();

    this.rushTimer = GAME_CONFIG.RUSH.duration;
    SoundFX.playRushStart();
    Renderer.spawnBurst(0.5, 0, "confetti", 35);
    this.addFloatingText(0.5, 0, "🔥 ESPORTS RUSH 2X CASH!", "#ff2e97");
    return true;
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
    return free[Math.floor(Math.random() * free.length)];
  },

  spawnCustomer() {
    const qCount = this.getQueueCount();
    if (qCount >= GAME_CONFIG.MAX_QUEUE) return;

    const spot = GAME_CONFIG.QUEUE_SPOTS[qCount];
    const color = this.SHIRT_COLORS[Math.floor(Math.random() * this.SHIRT_COLORS.length)];
    const maxPatience = GameState.getCounterPatience();

    this.customers.push({
      id: this.nextId++,
      x: GAME_CONFIG.DOOR.x,
      z: GAME_CONFIG.DOOR.z,
      tx: spot.x,
      tz: spot.z,
      rotY: -Math.PI / 2,
      walkPhase: Math.random() * 6,
      speed: 3.1,
      color,
      state: "walking_to_queue",
      queueIndex: qCount,
      patience: maxPatience,
      maxPatience: maxPatience,
      patienceActive: false,
      stationId: null,
      playProgress: 0,
      playDuration: 35,
      snackProgress: 0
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
    Renderer.spawnCoins(this.outsideVip.x, this.outsideVip.z, 14);
    Renderer.spawnBurst(this.outsideVip.x, this.outsideVip.z, "confetti", 20);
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
    front.playDuration = GameState.getStationPlayTime(freeStation.id);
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

  moveTowards(obj, tx, tz, speed, dt) {
    const dx = tx - obj.x;
    const dz = tz - obj.z;
    const dist = Math.hypot(dx, dz);
    if (dist > 0.02) obj.rotY = Math.atan2(dx, dz);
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
    if (this.rushTimer > 0) {
      this.rushTimer = Math.max(0, this.rushTimer - dt);
    }

    // Spawn faster as you expand into Zone 2, Zone 3, and Zone 4!
    const wifiLvl = GameState.data.cafe.wifi;
    const extraZones = GameState.getUnlockedZoneCount() - 1;
    const rushFactor = this.isRushActive() ? 0.65 : 1.0;
    const spawnInterval = Math.max(0.6, (4.0 - wifiLvl * 0.28 - extraZones * 0.55) * rushFactor);
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnCustomer();
      this.spawnTimer = spawnInterval;
    }

    this.updateOutsideVip(dt);

    const cashierLvl = GameState.data.staff.cashier;
    if (cashierLvl > 0) {
      const front = this.customers.find(
        (c) => c.state === "waiting_counter" && c.queueIndex === 0
      );
      if (front && this.findFreeCleanStation()) {
        const checkTime = Math.max(0.22, 1.5 - (cashierLvl - 1) * 0.2);
        this.cashierTimer += dt;
        if (this.cashierTimer >= checkTime) {
          this.cashierTimer = 0;
          this.checkInFrontCustomer(false);
        }
      } else {
        this.cashierTimer = 0;
      }
    }

    const techLvl = GameState.data.staff.technician;
    if (techLvl > 0) this.updateTechnician(dt, techLvl);

    for (let i = this.customers.length - 1; i >= 0; i--) {
      const c = this.customers[i];

      if (c.state === "walking_to_queue") {
        if (this.moveTowards(c, c.tx, c.tz, c.speed, dt)) {
          c.state = "waiting_counter";
          c.rotY = Math.PI;
          if (c.queueIndex === 0) {
            const maxP = GameState.getCounterPatience();
            c.patience = maxP;
            c.maxPatience = maxP;
            c.patienceActive = true;
          }
        }
      } else if (c.state === "waiting_counter") {
        if (c.queueIndex === 0) {
          c.patienceActive = true;
          c.patience -= dt;
          if (c.patience <= 0) {
            SoundFX.playError();
            this.addFloatingText(c.x, c.z, "😡 TOO SLOW!", "#ff4757");
            c.state = "leaving";
            c.queueIndex = -1;
            c.patienceActive = false;
            this.advanceQueue();
          }
        }
      } else if (c.state === "walking_to_seat") {
        if (this.moveTowards(c, c.tx, c.tz, c.speed * 1.45, dt)) {
          const cfg = GAME_CONFIG.STATIONS[c.stationId];
          c.state = "playing";
          c.rotY = cfg.sitRotY;
        }
      } else if (c.state === "playing") {
        c.playProgress += dt;
        c.walkPhase += dt * 7;
        if (c.playProgress >= c.playDuration) this.finishSession(c);
      } else if (c.state === "walking_to_snack") {
        if (this.moveTowards(c, c.tx, c.tz, c.speed * 1.2, dt)) {
          c.state = "buying_snack";
          c.snackProgress = 0;
          c.rotY = Math.PI / 2;
        }
      } else if (c.state === "buying_snack") {
        c.snackProgress += dt;
        if (c.snackProgress >= GAME_CONFIG.SNACK_BAR.serveTime) {
          this.finishSnackOrder(c);
        }
      } else if (c.state === "leaving") {
        if (this.moveTowards(c, GAME_CONFIG.DOOR.x + 0.6, GAME_CONFIG.DOOR.z + 1.4, c.speed * 1.45, dt)) {
          this.customers.splice(i, 1);
        }
      }
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y += 1.35 * dt;
      ft.life -= dt;
      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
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
      if (this.moveTowards(vip, vip.tx, vip.tz, 2.8, dt)) {
        vip.state = "waiting_outside";
        vip.rotY = Math.PI;
      }
    } else if (vip.state === "waiting_outside") {
      vip.walkPhase += dt * 5;
      if (!this.vipModalOpen) {
        vip.waitTimer -= dt;
        if (vip.waitTimer <= 0) vip.state = "leaving_outside";
      }
    } else if (vip.state === "leaving_outside") {
      if (this.moveTowards(vip, GAME_CONFIG.VIP_SPAWN_POS.x + 2, GAME_CONFIG.VIP_SPAWN_POS.z, 3.2, dt)) {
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
      const chance = Math.min(0.65, 0.12 + snacksLvl * 0.09);
      if (Math.random() < chance) {
        payout = Math.round(payout * 1.4);
        snackTip = true;
      }
    }

    const rushOn = this.isRushActive();
    if (rushOn) {
      payout *= GAME_CONFIG.RUSH.multiplier;
    } else {
      GameState.addHype(GAME_CONFIG.RUSH.hypePerSession);
    }

    GameState.addCash(payout);
    GameState.data.stats.gamersServed += 1;

    SoundFX.playCoin();
    Renderer.spawnCoins(cfg.x, cfg.z, rushOn ? 10 : snackTip ? 8 : 5);
    this.addFloatingText(
      cfg.x,
      cfg.z,
      rushOn
        ? `🔥 +$${GameState.formatCash(payout)} (2X!)`
        : snackTip
        ? `+$${GameState.formatCash(payout)} TIP!`
        : `+$${GameState.formatCash(payout)}`,
      rushOn ? "#ff2e97" : snackTip ? "#ffd166" : "#22ff88"
    );

    st.sessionsSinceClean += 1;
    if (st.sessionsSinceClean >= 3) st.needsClean = true;

    delete this.occupiedStations[stId];
    customer.stationId = null;

    if (
      GameState.data.snackBarLevel > 0 &&
      this.snackBarOccupiedBy === null &&
      Math.random() < 0.55
    ) {
      this.snackBarOccupiedBy = customer.id;
      customer.state = "walking_to_snack";
      customer.tx = GAME_CONFIG.SNACK_BAR.standX;
      customer.tz = GAME_CONFIG.SNACK_BAR.standZ;
    } else {
      customer.state = "leaving";
    }
  },

  finishSnackOrder(customer) {
    const sb = GAME_CONFIG.SNACK_BAR;
    let payout = GameState.getSnackBarIncome();
    const rushOn = this.isRushActive();
    if (rushOn) {
      payout *= GAME_CONFIG.RUSH.multiplier;
    } else {
      GameState.addHype(GAME_CONFIG.RUSH.hypePerSnack);
    }

    GameState.addCash(payout);
    GameState.data.stats.snacksServed += 1;
    SoundFX.playCoin();
    Renderer.spawnCoins(sb.x, sb.z, rushOn ? 8 : 4);
    this.addFloatingText(
      sb.x,
      sb.z,
      rushOn ? `☕ +$${GameState.formatCash(payout)} (2X!)` : `☕ +$${GameState.formatCash(payout)}`,
      "#facc15"
    );

    this.snackBarOccupiedBy = null;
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
        tech.isMoving = !this.moveTowards(tech, 0.6, 0.7, 2.5, dt);
        return;
      }
    }

    const st = GameState.data.stations[tech.targetStationId];
    if (!st || !st.needsClean) {
      tech.targetStationId = null;
      return;
    }

    const cfg = GAME_CONFIG.STATIONS[st.id];
    const arrived = this.moveTowards(tech, cfg.seatX, cfg.seatZ, 4.2 + level * 0.55, dt);
    tech.isMoving = !arrived;

    if (arrived) {
      const cleanDuration = Math.max(0.28, 1.4 - (level - 1) * 0.18);
      tech.cleanTimer += dt;
      if (tech.cleanTimer >= cleanDuration) {
        this.cleanStation(st.id);
        tech.targetStationId = null;
        tech.cleanTimer = 0;
      }
    }
  }
};