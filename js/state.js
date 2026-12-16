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

  // Dynamic Cafe Level based on setups, upgrades & area expansion
  getCafeLevel() {
    let pts = 0;
    this.data.stations.forEach((st) => {
      if (st.unlocked) {
        pts += 2 + (st.level - 1);
      }
    });
    pts -= 2; // starter PC #1 doesn't bump level 1
    pts += (this.data.staff.cashier + this.data.staff.technician) * 2;
    pts += (this.data.cafe.wifi + this.data.cafe.ac + this.data.cafe.snacks) * 2;
    if (this.data.expansions.zone2) pts += 6;
    return 1 + Math.floor(Math.max(0, pts) / 3);
  },

  // As Cafe Level rises, prices & rates scale progressively
  getLevelPriceMult() {
    const lvl = this.getCafeLevel();
    return 1 + (lvl - 1) * 0.14;
  },

  getLevelIncomeMult() {
    const lvl = this.getCafeLevel();
    return 1 + (lvl - 1) * 0.18;
  },

  isStationZoneUnlocked(stationId) {
    const cfg = GAME_CONFIG.STATIONS[stationId];
    if (!cfg || cfg.zone === 1) return true;
    if (cfg.zone === 2) return Boolean(this.data.expansions.zone2);
    return false;
  },

  getExpansionCost(expId) {
    const cfg = GAME_CONFIG.EXPANSIONS[expId];
    return Math.round(cfg.baseCost * (1 + (this.getCafeLevel() - 1) * 0.08));
  },

  getStationUnlockCost(stationId) {
    const cfg = GAME_CONFIG.STATIONS[stationId];
    if (cfg.unlockCost === 0) return 0;
    return Math.round(cfg.unlockCost * this.getLevelPriceMult());
  },

  getStationUpgradeCost(stationId) {
    const cfg = GAME_CONFIG.STATIONS[stationId];
    const st = this.data.stations[stationId];
    return Math.floor(
      cfg.baseUpgradeCost * Math.pow(1.55, st.level - 1) * this.getLevelPriceMult()
    );
  },

  getStationIncome(stationId) {
    const cfg = GAME_CONFIG.STATIONS[stationId];
    const st = this.data.stations[stationId];
    const levelMult = 1 + (st.level - 1) * 0.45;
    const acMult = 1 + this.data.cafe.ac * 0.2;
    return Math.round(cfg.baseIncome * levelMult * acMult * this.getLevelIncomeMult());
  },

  getStaffCost(staffId) {
    const cfg = GAME_CONFIG.STAFF.find((s) => s.id === staffId);
    const lvl = this.data.staff[staffId];
    return Math.floor(cfg.baseCost * Math.pow(1.85, lvl) * this.getLevelPriceMult());
  },

  getCafeUpgradeCost(upgId) {
    const cfg = GAME_CONFIG.CAFE_UPGRADES.find((u) => u.id === upgId);
    const lvl = this.data.cafe[upgId];
    return Math.floor(cfg.baseCost * Math.pow(1.72, lvl) * this.getLevelPriceMult());
  },

  getVipAdReward() {
    const lvl = this.getCafeLevel();
    return Math.round(140 * Math.pow(1.38, lvl - 1));
  },

  formatCash(num) {
    if (num >= 1000000) return (num / 1000000).toFixed(2) + "M";
    if (num >= 10000) return (num / 1000).toFixed(1) + "K";
    return Math.floor(num).toLocaleString();
  }
};