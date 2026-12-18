const BackgroundCafeIncome = {
  timer: null,
  pendingCash: 0,
  saveCounter: 0,
  pillEl: null,
  lastBreakdown: [],

  isZoneUnlocked(cafeData, zone) {
    if (!zone || zone === 1) return true;
    const exp = cafeData && cafeData.expansions;
    if (!exp) return false;
    if (zone === 2) return Boolean(exp.zone2);
    if (zone === 3) return Boolean(exp.zone3);
    if (zone === 4) return Boolean(exp.zone4);
    return false;
  },

  getCafeIncomePerSec(cafeCfg, cafeData) {
    if (!cafeCfg || !cafeData || !cafeData.unlocked) return 0;

    let perSec = 0;
    const im = cafeCfg.incomeMult || 1;
    const acLvl = (cafeData.cafe && cafeData.cafe.ac) || 0;
    const acMult = 1 + acLvl * 0.1;

    // 1. Unlocked stations in unlocked zones
    (cafeData.stations || []).forEach((st) => {
      if (!st || !st.unlocked) return;
      const stCfg = GAME_CONFIG.STATIONS[st.id];
      if (!stCfg) return;
      if (!this.isZoneUnlocked(cafeData, stCfg.zone)) return;

      const partsCfg =
        (GAME_CONFIG.STATION_PARTS && GAME_CONFIG.STATION_PARTS[stCfg.type]) ||
        (GAME_CONFIG.STATION_PARTS && GAME_CONFIG.STATION_PARTS.pc) ||
        [];

      let totalPct = 0;
      let upgrades = 0;
      let maxUpgrades = 0;

      partsCfg.forEach((p) => {
        const curLvl = (st.parts && st.parts[p.id]) || 1;
        upgrades += curLvl - 1;
        maxUpgrades += Math.max(0, (p.maxLevel || 1) - 1);
        for (let step = 1; step < curLvl; step++) {
          totalPct += (p.basePct || 0) + (step - 1);
        }
      });

      const partMult = 1 + totalPct / 100;
      const sessionIncome = stCfg.baseIncome * im * partMult * acMult;

      const progress = Math.min(1, upgrades / Math.max(1, maxUpgrades));
      const playTime =
        stCfg.basePlayTime - (stCfg.basePlayTime - stCfg.minPlayTime) * progress;

      const cashierLvl = (cafeData.staff && cafeData.staff.cashier) || 0;
      const turnoverDelay = Math.max(1.5, 4.5 - cashierLvl * 0.5);
      const cycleSec = Math.max(2, playTime + turnoverDelay);

      perSec += sessionIncome / cycleSec;
    });

    // 2. Coffee & Snack Bar income
    if (cafeData.snackBarLevel > 0 && GAME_CONFIG.SNACK_BAR) {
      const sb = GAME_CONFIG.SNACK_BAR;
      const snackIncome = sb.baseIncome * im * (1 + (cafeData.snackBarLevel - 1) * 0.45);
      const snacksUpg = (cafeData.cafe && cafeData.cafe.snacks) || 0;
      const snackInterval = Math.max(5, 14 - snacksUpg * 1.2);
      perSec += snackIncome / snackInterval;
    }

    return perSec;
  },

  getTotalBackgroundPerSec() {
    if (
      typeof GameState === "undefined" ||
      !GameState.root ||
      !GameState.root.cafes ||
      typeof GAME_CONFIG === "undefined" ||
      !GAME_CONFIG.CAFES
    ) {
      return { total: 0, list: [] };
    }

    const activeId = GameState.root.activeCafeId;
    let total = 0;
    const list = [];

    GAME_CONFIG.CAFES.forEach((cfg) => {
      if (cfg.id === activeId) return;
      const cafeData = GameState.root.cafes[cfg.id];
      if (!cafeData || !cafeData.unlocked) return;

      const rate = this.getCafeIncomePerSec(cfg, cafeData);
      if (rate > 0) {
        total += rate;
        list.push({
          id: cfg.id,
          name: cfg.name || cfg.id,
          rate
        });
      }
    });

    return { total, list };
  },

  formatRate(val) {
    if (val >= 1000) return GameState.formatCash(val);
    if (val >= 10) return Math.round(val).toString();
    return val.toFixed(1);
  },

  injectUI() {
    if (document.getElementById("bg-income-pill")) return;

    const style = document.createElement("style");
    style.textContent = `
      #bg-income-pill {
        position: fixed;
        right: 12px;
        bottom: 136px;
        z-index: 25;
        display: none;
        align-items: center;
        gap: 5px;
        padding: 6px 11px;
        border-radius: 999px;
        background: rgba(15, 23, 42, 0.9);
        border: 1.5px solid #22ff88;
        color: #22ff88;
        font-family: system-ui, -apple-system, sans-serif;
        font-size: 11.5px;
        font-weight: 800;
        box-shadow: 0 4px 14px rgba(0, 0, 0, 0.45), 0 0 10px rgba(34, 255, 136, 0.25);
        cursor: pointer;
        user-select: none;
        -webkit-tap-highlight-color: transparent;
      }
      body.has-banner #bg-income-pill {
        bottom: 192px;
      }
      #bg-income-pill:active {
        transform: scale(0.96);
      }
    `;
    document.head.appendChild(style);

    const pill = document.createElement("button");
    pill.id = "bg-income-pill";
    pill.type = "button";
    pill.addEventListener("click", () => {
      if (!this.lastBreakdown.length) return;
      const summary = this.lastBreakdown
        .map((item) => `${item.name}: +$${this.formatRate(item.rate)}/s`)
        .join("  •  ");
      if (typeof AdsManager !== "undefined" && typeof AdsManager.showStatus === "function") {
        AdsManager.showStatus("🌍 " + summary, 4500);
      } else {
        const toast = document.getElementById("hint-toast");
        if (toast) toast.textContent = "🌍 " + summary;
      }
    });

    (document.getElementById("app") || document.body).appendChild(pill);
    this.pillEl = pill;
  },

  tick() {
    const { total, list } = this.getTotalBackgroundPerSec();
    this.lastBreakdown = list;

    if (!this.pillEl) this.injectUI();

    if (total <= 0) {
      if (this.pillEl) this.pillEl.style.display = "none";
      return;
    }

    if (this.pillEl) {
      this.pillEl.style.display = "flex";
      this.pillEl.textContent = `🌍 Other Cafes: +$${this.formatRate(total)}/s`;
    }

    this.pendingCash += total;
    const wholeCash = Math.floor(this.pendingCash);
    if (wholeCash > 0) {
      this.pendingCash -= wholeCash;
      GameState.addCash(wholeCash);
      this.saveCounter += 1;

      if (this.saveCounter >= 10) {
        this.saveCounter = 0;
        GameState.save();
      }
    }
  },

  init() {
    if (this.timer) clearInterval(this.timer);
    this.injectUI();
    this.timer = setInterval(() => this.tick(), 1000);
  }
};

window.addEventListener("DOMContentLoaded", () => {
  setTimeout(() => BackgroundCafeIncome.init(), 800);
});
