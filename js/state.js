const GameState = {
  root: null,
  data: null,

  createDefaultParts(type) {
    const list = GAME_CONFIG.STATION_PARTS[type] || GAME_CONFIG.STATION_PARTS.pc;
    const parts = {};
    list.forEach((p) => {
      parts[p.id] = 1;
    });
    return parts;
  },

  createDefaultCafe(unlocked = false) {
    return {
      unlocked,
      hype: 0,
      snackBarLevel: 0,
      missionIndex: 0,
      stats: {
        gamersServed: 0,
        partsUpgraded: 0,
        snacksServed: 0,
        rushesUsed: 0
      },
      expansions: {
        zone2: false,
        zone3: false,
        zone4: false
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

  mergeCafe(saved, defaultUnlocked) {
    const def = this.createDefaultCafe(defaultUnlocked);
    if (!saved) return def;
    return {
      unlocked: saved.unlocked !== undefined ? Boolean(saved.unlocked) : defaultUnlocked,
      hype: typeof saved.hype === "number" ? saved.hype : 0,
      snackBarLevel: typeof saved.snackBarLevel === "number" ? saved.snackBarLevel : 0,
      missionIndex: typeof saved.missionIndex === "number" ? saved.missionIndex : 0,
      stats: { ...def.stats, ...(saved.stats || {}) },
      expansions: { ...def.expansions, ...(saved.expansions || {}) },
      stations: def.stations.map((st, idx) => {
        const s = saved.stations && saved.stations[idx];
        if (!s) return st;
        return {
          ...st,
          unlocked: Boolean(s.unlocked),
          sessionsSinceClean: s.sessionsSinceClean || 0,
          needsClean: Boolean(s.needsClean),
          parts: { ...st.parts, ...(s.parts || {}) }
        };
      }),
      staff: { ...def.staff, ...(saved.staff || {}) },
      cafe: { ...def.cafe, ...(saved.cafe || {}) }
    };
  },

  createDefaultRoot() {
    const cafes = {};
    GAME_CONFIG.CAFES.forEach((c, idx) => {
      cafes[c.id] = this.createDefaultCafe(idx === 0);
    });
    return {
      cash: 50,
      activeCafeId: GAME_CONFIG.CAFES[0].id,
      cafes
    };
  },

  bindActiveCafe() {
    GAME_CONFIG.CAFES.forEach((c) => {
      const obj = this.root.cafes[c.id];
      Object.defineProperty(obj, "cash", {
        get: () => this.root.cash,
        set: (val) => {
          this.root.cash = val;
        },
        enumerable: false,
        configurable: true
      });
    });
    if (!this.root.cafes[this.root.activeCafeId]) {
      this.root.activeCafeId = GAME_CONFIG.CAFES[0].id;
    }
    this.data = this.root.cafes[this.root.activeCafeId];
  },

  load() {
    // Strictly loads saved state only — ZERO offline earnings
    try {
      const rawV4 = localStorage.getItem(GAME_CONFIG.SAVE_KEY);
      if (rawV4) {
        const parsed = JSON.parse(rawV4);
        const defRoot = this.createDefaultRoot();
        const cafes = {};
        GAME_CONFIG.CAFES.forEach((c, idx) => {
          cafes[c.id] = this.mergeCafe(parsed.cafes && parsed.cafes[c.id], idx === 0);
        });
        this.root = {
          cash: typeof parsed.cash === "number" ? parsed.cash : defRoot.cash,
          activeCafeId: parsed.activeCafeId || defRoot.activeCafeId,
          cafes
        };
        this.bindActiveCafe();
        return;
      }

      const rawV3 = localStorage.getItem(GAME_CONFIG.LEGACY_SAVE_KEY);
      if (rawV3) {
        const old = JSON.parse(rawV3);
        const defRoot = this.createDefaultRoot();
        defRoot.cash = typeof old.cash === "number" ? old.cash : 50;
        defRoot.cafes.street = this.mergeCafe(old, true);
        this.root = defRoot;
        this.bindActiveCafe();
        this.save();
        return;
      }

      this.root = this.createDefaultRoot();
      this.bindActiveCafe();
    } catch {
      this.root = this.createDefaultRoot();
      this.bindActiveCafe();
    }
  },

  save() {
    try {
      localStorage.setItem(GAME_CONFIG.SAVE_KEY, JSON.stringify(this.root));
    } catch {
      // Ignore storage quota errors
    }
  },

  reset() {
    localStorage.removeItem(GAME_CONFIG.SAVE_KEY);
    localStorage.removeItem(GAME_CONFIG.LEGACY_SAVE_KEY);
    this.root = this.createDefaultRoot();
    this.bindActiveCafe();
    this.save();
  },

  addCash(amount) {
    this.root.cash += amount;
  },

  spendCash(amount) {
    if (this.root.cash < amount) return false;
    this.root.cash -= amount;
    this.save();
    return true;
  },

  getActiveCafeConfig() {
    return GAME_CONFIG.CAFES.find((c) => c.id === this.root.activeCafeId) || GAME_CONFIG.CAFES[0];
  },

  isCafeUnlocked(cafeId) {
    return Boolean(this.root.cafes[cafeId] && this.root.cafes[cafeId].unlocked);
  },

  getCafeUnlockedSetupCount(cafeId) {
    const c = this.root.cafes[cafeId];
    if (!c) return 0;
    return c.stations.filter((s) => s.unlocked).length;
  },

  unlockCafe(cafeId) {
    const cfg = GAME_CONFIG.CAFES.find((c) => c.id === cafeId);
    if (!cfg || this.isCafeUnlocked(cafeId)) return false;
    if (!this.spendCash(cfg.unlockCost)) return false;
    this.root.cafes[cafeId].unlocked = true;
    this.root.activeCafeId = cafeId;
    this.bindActiveCafe();
    this.save();
    return true;
  },

  switchCafe(cafeId) {
    if (!this.isCafeUnlocked(cafeId)) return false;
    if (this.root.activeCafeId === cafeId) return false;
    this.root.activeCafeId = cafeId;
    this.bindActiveCafe();
    this.save();
    return true;
  },

  getUnlockedZoneCount() {
    let count = 1;
    if (this.data.expansions.zone2) count += 1;
    if (this.data.expansions.zone3) count += 1;
    if (this.data.expansions.zone4) count += 1;
    return count;
  },

  addHype(amount) {
    this.data.hype = Math.min(100, (this.data.hype || 0) + amount);
  },

  getSnackBarCost() {
    const sb = GAME_CONFIG.SNACK_BAR;
    const cm = this.getActiveCafeConfig().costMult;
    if (this.data.snackBarLevel === 0) return Math.round(sb.unlockCost * cm);
    return Math.floor(
      sb.baseUpgradeCost * cm * Math.pow(1.7, this.data.snackBarLevel - 1) * this.getUpgradePriceFactor()
    );
  },

  getSnackBarIncome() {
    const sb = GAME_CONFIG.SNACK_BAR;
    const im = this.getActiveCafeConfig().incomeMult;
    const lvl = Math.max(1, this.data.snackBarLevel);
    return Math.round(sb.baseIncome * im * (1 + (lvl - 1) * 0.45));
  },

  getCurrentMission() {
    const im = this.getActiveCafeConfig().incomeMult;
    const idx = this.data.missionIndex || 0;
    if (idx < GAME_CONFIG.MISSIONS.length) {
      const m = GAME_CONFIG.MISSIONS[idx];
      return { ...m, reward: Math.round(m.reward * im) };
    }
    const extraStep = idx - GAME_CONFIG.MISSIONS.length + 1;
    const target = 30 + extraStep * 20;
    return {
      id: 100 + extraStep,
      title: `Serve ${target} Total Gamers`,
      type: "gamersServed",
      target,
      reward: Math.round((12000 + extraStep * 4000) * im)
    };
  },

  getMissionProgress(m) {
    if (!m) return 0;
    if (m.type === "gamersServed") return this.data.stats.gamersServed;
    if (m.type === "partsUpgraded") return Math.max(this.data.stats.partsUpgraded, this.getTotalPartUpgrades());
    if (m.type === "snacksServed") return this.data.stats.snacksServed;
    if (m.type === "rushesUsed") return this.data.stats.rushesUsed;
    if (m.type === "stationUnlocked") return this.data.stations[m.stationId].unlocked ? 1 : 0;
    if (m.type === "staffLevel") return this.data.staff[m.staffId] || 0;
    if (m.type === "snackBarLevel") return this.data.snackBarLevel;
    if (m.type === "zone2") return this.data.expansions.zone2 ? 1 : 0;
    if (m.type === "zone3") return this.data.expansions.zone3 ? 1 : 0;
    if (m.type === "zone4") return this.data.expansions.zone4 ? 1 : 0;
    return 0;
  },

  isMissionReady() {
    const m = this.getCurrentMission();
    return this.getMissionProgress(m) >= m.target;
  },

  claimCurrentMission() {
    const m = this.getCurrentMission();
    if (this.getMissionProgress(m) < m.target) return null;
    this.addCash(m.reward);
    this.data.missionIndex += 1;
    this.save();
    return m;
  },

  getStationPartsConfig(stationId) {
    const cfg = GAME_CONFIG.STATIONS[stationId];
    return GAME_CONFIG.STATION_PARTS[cfg.type] || GAME_CONFIG.STATION_PARTS.pc;
  },

  getPartLevel(stationId, partId) {
    const st = this.data.stations[stationId];
    return (st && st.parts && st.parts[partId]) || 1;
  },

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

  getPartNextIncomePct(stationId, partId) {
    const partsCfg = this.getStationPartsConfig(stationId);
    const pCfg = partsCfg.find((p) => p.id === partId);
    const curLvl = this.getPartLevel(stationId, partId);
    return pCfg.basePct + (curLvl - 1);
  },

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

  getTotalPartUpgrades() {
    let total = 0;
    this.data.stations.forEach((st) => {
      if (st.unlocked) total += this.getStationLevel(st.id) - 1;
    });
    return total;
  },

  getTotalUpgradesCount() {
    let total = this.getTotalPartUpgrades();
    total += this.data.staff.cashier + this.data.staff.technician;
    total += this.data.cafe.patience + this.data.cafe.wifi + this.data.cafe.ac + this.data.cafe.snacks;
    if (this.data.snackBarLevel > 1) total += this.data.snackBarLevel - 1;
    return total;
  },

  getUpgradePriceFactor() {
    return 1 + this.getTotalUpgradesCount() * 0.012;
  },

  getPartUpgradeCost(stationId, partId) {
    const cfg = GAME_CONFIG.STATIONS[stationId];
    const partsCfg = this.getStationPartsConfig(stationId);
    const pCfg = partsCfg.find((p) => p.id === partId);
    const curLvl = this.getPartLevel(stationId, partId);
    const cm = this.getActiveCafeConfig().costMult;
    return Math.floor(
      cfg.basePartCost * cm * pCfg.costWeight * Math.pow(1.62, curLvl - 1) * this.getUpgradePriceFactor()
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
    this.data.stats.partsUpgraded += 1;
    this.save();
    return { newLevel: curLvl + 1, gainPct, partCfg: pCfg };
  },

  getStationPlayTime(stationId) {
    const cfg = GAME_CONFIG.STATIONS[stationId];
    const upgrades = this.getStationLevel(stationId) - 1;
    const maxUpgrades = Math.max(1, this.getStationMaxLevel(stationId) - 1);
    const progress = Math.min(1, upgrades / maxUpgrades);
    const time = cfg.basePlayTime - (cfg.basePlayTime - cfg.minPlayTime) * progress;
    return Number(time.toFixed(1));
  },

  getStationIncome(stationId) {
    const cfg = GAME_CONFIG.STATIONS[stationId];
    const im = this.getActiveCafeConfig().incomeMult;
    const partMult = 1 + this.getStationTotalIncomePct(stationId) / 100;
    const acMult = 1 + this.data.cafe.ac * 0.10;
    return Math.round(cfg.baseIncome * im * partMult * acMult);
  },

  getCounterPatience() {
    return GAME_CONFIG.PATIENCE_SECONDS + (this.data.cafe.patience || 0) * 5;
  },

  isStationZoneUnlocked(stationId) {
    const cfg = GAME_CONFIG.STATIONS[stationId];
    if (!cfg || cfg.zone === 1) return true;
    if (cfg.zone === 2) return Boolean(this.data.expansions.zone2);
    if (cfg.zone === 3) return Boolean(this.data.expansions.zone3);
    if (cfg.zone === 4) return Boolean(this.data.expansions.zone4);
    return false;
  },

  getExpansionCost(expId) {
    const cfg = GAME_CONFIG.EXPANSIONS[expId];
    if (!cfg) return 0;
    return Math.round(cfg.baseCost * this.getActiveCafeConfig().costMult);
  },

  getStationUnlockCost(stationId) {
    const cfg = GAME_CONFIG.STATIONS[stationId];
    if (cfg.unlockCost === 0) return 0;
    return Math.round(cfg.unlockCost * this.getActiveCafeConfig().costMult);
  },

  getStaffCost(staffId) {
    const cfg = GAME_CONFIG.STAFF.find((s) => s.id === staffId);
    const lvl = this.data.staff[staffId];
    const cm = this.getActiveCafeConfig().costMult;
    return Math.floor(cfg.baseCost * cm * Math.pow(1.85, lvl) * this.getUpgradePriceFactor());
  },

  getCafeUpgradeCost(upgId) {
    const cfg = GAME_CONFIG.CAFE_UPGRADES.find((u) => u.id === upgId);
    const lvl = this.data.cafe[upgId];
    const cm = this.getActiveCafeConfig().costMult;
    return Math.floor(cfg.baseCost * cm * Math.pow(1.75, lvl) * this.getUpgradePriceFactor());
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