const GameState = {
  data: null,

  createDefault() {
    return {
      cash: 50,
      expansions: {
        zone2: false
      },
      stations: GAME_CONFIG.STATIONS.map((cfg, i) => ({
        id: cfg.id,
        unlocked: i === 0,
        level: 1,
        speedLevel: 1,
        sessionsSinceClean: 0,
        needsClean: false
      })),
      staff: {
        cashier: 0,
        technician: 0
      },
      cafe: {
        wifi: 0,
        ac: 0,
        snacks: 0
      }
    };
  },

  load() {
    // Strictly loads saved state only — ZERO offline earnings
    try {
      const raw = localStorage.getItem(GAME_CONFIG.SAVE_KEY);
      if (!raw) {
        this.data = this.createDefault();
        return;
      }
      const parsed = JSON.parse(raw);
      const def = this.createDefault();

      this.data = {
        cash: typeof parsed.cash === "number" ? parsed.cash : def.cash,
        expansions: { ...def.expansions, ...(parsed.expansions || {}) },
        stations: def.stations.map((st, idx) => {
          const saved = parsed.stations && parsed.stations[idx];
          return saved ? { ...st, ...saved, speedLevel: saved.speedLevel || 1 } : st;
        }),
        staff: { ...def.staff, ...(parsed.staff || {}) },
        cafe: { ...def.cafe, ...(parsed.cafe || {}) }
      };
    } catch {
      this.data = this.createDefault();
    }
  },

  save() {
    try {
      localStorage.setItem(GAME_CONFIG.SAVE_KEY, JSON.stringify(this.data));
    } catch {
      // Ignore storage quota errors
    }
  },

  reset() {
    localStorage.removeItem(GAME_CONFIG.SAVE_KEY);
    this.data = this.createDefault();
    this.save();
  },

  addCash(amount) {
    this.data.cash += amount;
  },

  spendCash(amount) {
    if (this.data.cash < amount) return false;
    this.data.cash -= amount;
    this.save();
    return true;
  },

  // Counts total upgrades purchased so upgrade prices rise steadily (NO earnings boost!)
  getTotalUpgradesCount() {
    let total = 0;
    this.data.stations.forEach((st) => {
      if (st.unlocked) {
        total += (st.level - 1) + (st.speedLevel - 1);
      }
    });
    total += this.data.staff.cashier + this.data.staff.technician;
    total += this.data.cafe.wifi + this.data.cafe.ac + this.data.cafe.snacks;
    return total;
  },

  getUpgradePriceFactor() {
    return 1 + this.getTotalUpgradesCount() * 0.025;
  },

  isStationZoneUnlocked(stationId) {
    const cfg = GAME_CONFIG.STATIONS[stationId];
    if (!cfg || cfg.zone === 1) return true;
    if (cfg.zone === 2) return Boolean(this.data.expansions.zone2);
    return false;
  },

  getExpansionCost(expId) {
    const cfg = GAME_CONFIG.EXPANSIONS[expId];
    return Math.round(cfg.baseCost);
  },

  getStationUnlockCost(stationId) {
    const cfg = GAME_CONFIG.STATIONS[stationId];
    return cfg.unlockCost;
  },

  // Price rises steeply per upgrade + gently with total cafe upgrades
  getStationUpgradeCost(stationId) {
    const cfg = GAME_CONFIG.STATIONS[stationId];
    const st = this.data.stations[stationId];
    return Math.floor(
      cfg.baseUpgradeCost * Math.pow(1.62, st.level - 1) * this.getUpgradePriceFactor()
    );
  },

  getStationSpeedCost(stationId) {
    const cfg = GAME_CONFIG.STATIONS[stationId];
    const st = this.data.stations[stationId];
    return Math.floor(
      cfg.baseSpeedCost * Math.pow(1.65, st.speedLevel - 1) * this.getUpgradePriceFactor()
    );
  },

  // Play duration starts slow & decreases smoothly as you upgrade Speed
  getStationPlayTime(stationId) {
    const cfg = GAME_CONFIG.STATIONS[stationId];
    const st = this.data.stations[stationId];
    const maxSteps = Math.max(1, cfg.speedMaxLevel - 1);
    const progress = Math.min(1, (st.speedLevel - 1) / maxSteps);
    const time = cfg.basePlayTime - (cfg.basePlayTime - cfg.minPlayTime) * progress;
    return Number(time.toFixed(1));
  },

  // Earnings depend STRICTLY on this station's Income upgrade + AC upgrade (Zero level boost)
  getStationIncome(stationId) {
    const cfg = GAME_CONFIG.STATIONS[stationId];
    const st = this.data.stations[stationId];
    const levelMult = 1 + (st.level - 1) * 0.30;
    const acMult = 1 + this.data.cafe.ac * 0.10;
    return Math.round(cfg.baseIncome * levelMult * acMult);
  },

  getStaffCost(staffId) {
    const cfg = GAME_CONFIG.STAFF.find((s) => s.id === staffId);
    const lvl = this.data.staff[staffId];
    return Math.floor(cfg.baseCost * Math.pow(1.9, lvl) * this.getUpgradePriceFactor());
  },

  getCafeUpgradeCost(upgId) {
    const cfg = GAME_CONFIG.CAFE_UPGRADES.find((u) => u.id === upgId);
    const lvl = this.data.cafe[upgId];
    return Math.floor(cfg.baseCost * Math.pow(1.8, lvl) * this.getUpgradePriceFactor());
  },

  // Balanced VIP reward: ~3.5x total income of currently unlocked setups
  getVipAdReward() {
    let activeIncomeSum = 0;
    this.data.stations.forEach((st) => {
      if (st.unlocked && this.isStationZoneUnlocked(st.id)) {
        activeIncomeSum += this.getStationIncome(st.id);
      }
    });
    return Math.max(85, Math.round(activeIncomeSum * 3.5));
  },

  formatCash(num) {
    if (num >= 1000000) return (num / 1000000).toFixed(2) + "M";
    if (num >= 10000) return (num / 1000).toFixed(1) + "K";
    return Math.floor(num).toLocaleString();
  }
};