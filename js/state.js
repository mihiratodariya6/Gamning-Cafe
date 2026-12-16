const GameState = {
  data: null,

  createDefault() {
    return {
      cash: 50,
      stations: GAME_CONFIG.STATIONS.map((cfg, i) => ({
        id: cfg.id,
        unlocked: i === 0,
        level: 1,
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
    // Strictly loads saved progress only — ZERO offline earnings calculation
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
        stations: def.stations.map((st, idx) => {
          const saved = parsed.stations && parsed.stations[idx];
          return saved ? { ...st, ...saved } : st;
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

  getStationUpgradeCost(stationId) {
    const cfg = GAME_CONFIG.STATIONS[stationId];
    const st = this.data.stations[stationId];
    return Math.floor(cfg.baseUpgradeCost * Math.pow(1.55, st.level - 1));
  },

  getStationIncome(stationId) {
    const cfg = GAME_CONFIG.STATIONS[stationId];
    const st = this.data.stations[stationId];
    const levelMult = 1 + (st.level - 1) * 0.45;
    const acMult = 1 + this.data.cafe.ac * 0.2;
    return Math.round(cfg.baseIncome * levelMult * acMult);
  },

  getStaffCost(staffId) {
    const cfg = GAME_CONFIG.STAFF.find((s) => s.id === staffId);
    const lvl = this.data.staff[staffId];
    return Math.floor(cfg.baseCost * Math.pow(1.9, lvl));
  },

  getCafeUpgradeCost(upgId) {
    const cfg = GAME_CONFIG.CAFE_UPGRADES.find((u) => u.id === upgId);
    const lvl = this.data.cafe[upgId];
    return Math.floor(cfg.baseCost * Math.pow(1.75, lvl));
  },

  formatCash(num) {
    if (num >= 1000000) return "$" + (num / 1000000).toFixed(2) + "M";
    if (num >= 10000) return "$" + (num / 1000).toFixed(1) + "K";
    return "$" + Math.floor(num).toLocaleString();
  }
};