const GameState = {
  data: null,

  createDefaultParts(type) {
    const list = GAME_CONFIG.STATION_PARTS[type] || GAME_CONFIG.STATION_PARTS.pc;
    const parts = {};
    list.forEach((p) => {
      parts[p.id] = 1;
    });
    return parts;
  },

  createDefault() {
    return {
      cash: 50,
      expansions: {
        zone2: false
      },
      stations: GAME_CONFIG.STATIONS.map((cfg, i) => ({
        id: cfg.id,
        unlocked: i === 0,
        parts: this.createDefaultParts(cfg.type),
        sessionsSinceClean: 0,
        needsClean: false
      })),
      staff: {
        cashier: 0,
        technician: 0
      },
      cafe: {
        patience: 0,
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
          if (!saved) return st;
          return {
            ...st,
            unlocked: Boolean(saved.unlocked),
            sessionsSinceClean: saved.sessionsSinceClean || 0,
            needsClean: Boolean(saved.needsClean),
            parts: { ...st.parts, ...(saved.parts || {}) }
          };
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

  // --- Per-Station Parts & Levels ---
  getStationPartsConfig(stationId) {
    const cfg = GAME_CONFIG.STATIONS[stationId];
    return GAME_CONFIG.STATION_PARTS[cfg.type] || GAME_CONFIG.STATION_PARTS.pc;
  },

  getPartLevel(stationId, partId) {
    const st = this.data.stations[stationId];
    return (st && st.parts && st.parts[partId]) || 1;
  },

  // Setup Level grows 1 -> 26 purely from upgrading THIS setup's own parts
  getStationLevel(stationId) {
    const partsCfg = this.getStationPartsConfig(stationId);
    let upgrades = 0;
    partsCfg.forEach((p) => {
      upgrades += this.getPartLevel(stationId, p.id) - 1;
    });
    return 1 + upgrades;
  },

  getStationMaxLevel(stationId) {
    const partsCfg = this.getStationPartsConfig(stationId);
    let maxUpgrades = 0;
    partsCfg.forEach((p) => {
      maxUpgrades += p.maxLevel - 1;
    });
    return 1 + maxUpgrades;
  },

  // Incremental % boost for next upgrade: +2%, +3%, +4%, +5%, +6%...
  getPartNextIncomePct(stationId, partId) {
    const partsCfg = this.getStationPartsConfig(stationId);
    const pCfg = partsCfg.find((p) => p.id === partId);
    const curLvl = this.getPartLevel(stationId, partId);
    return pCfg.basePct + (curLvl - 1);
  },

  // Total % income boost earned from ALL parts on THIS setup
  getStationTotalIncomePct(stationId) {
    const partsCfg = this.getStationPartsConfig(stationId);
    let totalPct = 0;
    partsCfg.forEach((p) => {
      const curLvl = this.getPartLevel(stationId, p.id);
      for (let step = 1; step < curLvl; step++) {
        totalPct += p.basePct + (step - 1);
      }
    });
    return totalPct;
  },

  getTotalUpgradesCount() {
    let total = 0;
    this.data.stations.forEach((st) => {
      if (st.unlocked) {
        total += this.getStationLevel(st.id) - 1;
      }
    });
    total += this.data.staff.cashier + this.data.staff.technician;
    total += this.data.cafe.patience + this.data.cafe.wifi + this.data.cafe.ac + this.data.cafe.snacks;
    return total;
  },

  // Prices gently scale as your cafe buys more upgrades (NO fake earnings boost)
  getUpgradePriceFactor() {
    return 1 + this.getTotalUpgradesCount() * 0.015;
  },

  getPartUpgradeCost(stationId, partId) {
    const cfg = GAME_CONFIG.STATIONS[stationId];
    const partsCfg = this.getStationPartsConfig(stationId);
    const pCfg = partsCfg.find((p) => p.id === partId);
    const curLvl = this.getPartLevel(stationId, partId);
    return Math.floor(
      cfg.basePartCost * pCfg.costWeight * Math.pow(1.62, curLvl - 1) * this.getUpgradePriceFactor()
    );
  },

  upgradeStationPart(stationId, partId) {
    const partsCfg = this.getStationPartsConfig(stationId);
    const pCfg = partsCfg.find((p) => p.id === partId);
    const curLvl = this.getPartLevel(stationId, partId);
    if (!pCfg || curLvl >= pCfg.maxLevel) return null;

    const cost = this.getPartUpgradeCost(stationId, partId);
    const gainPct = this.getPartNextIncomePct(stationId, partId);
    if (!this.spendCash(cost)) return null;

    this.data.stations[stationId].parts[partId] = curLvl + 1;
    this.save();
    return { newLevel: curLvl + 1, gainPct, partCfg: pCfg };
  },

  // Play duration starts slow & gets faster as THIS setup's parts are upgraded (capped at minPlayTime 15s-22s)
  getStationPlayTime(stationId) {
    const cfg = GAME_CONFIG.STATIONS[stationId];
    const upgrades = this.getStationLevel(stationId) - 1;
    const maxUpgrades = Math.max(1, this.getStationMaxLevel(stationId) - 1);
    const progress = Math.min(1, upgrades / maxUpgrades);
    const time = cfg.basePlayTime - (cfg.basePlayTime - cfg.minPlayTime) * progress;
    return Number(time.toFixed(1));
  },

  // Earnings depend strictly on THIS setup's part upgrades + AC upgrade
  getStationIncome(stationId) {
    const cfg = GAME_CONFIG.STATIONS[stationId];
    const partMult = 1 + this.getStationTotalIncomePct(stationId) / 100;
    const acMult = 1 + this.data.cafe.ac * 0.10;
    return Math.round(cfg.baseIncome * partMult * acMult);
  },

  getCounterPatience() {
    return GAME_CONFIG.PATIENCE_SECONDS + (this.data.cafe.patience || 0) * 5;
  },

  isStationZoneUnlocked(stationId) {
    const cfg = GAME_CONFIG.STATIONS[stationId];
    if (!cfg || cfg.zone === 1) return true;
    if (cfg.zone === 2) return Boolean(this.data.expansions.zone2);
    return false;
  },

  getExpansionCost(expId) {
    return Math.round(GAME_CONFIG.EXPANSIONS[expId].baseCost);
  },

  getStationUnlockCost(stationId) {
    return GAME_CONFIG.STATIONS[stationId].unlockCost;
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

  getVipAdReward() {
    let activeIncomeSum = 0;
    this.data.stations.forEach((st) => {
      if (st.unlocked && this.isStationZoneUnlocked(st.id)) {
        activeIncomeSum += this.getStationIncome(st.id);
      }
    });
    return Math.max(120, Math.round(activeIncomeSum * 2.5));
  },

  formatCash(num) {
    if (num >= 1000000) return (num / 1000000).toFixed(2) + "M";
    if (num >= 10000) return (num / 1000).toFixed(1) + "K";
    return Math.floor(num).toLocaleString();
  }
};