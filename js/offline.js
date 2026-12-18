const OfflineEarnings = {
  KEY: "neon_cafe_last_active_v1",
  MIN_AWAY_SEC: 60,        // Minimum 1 minute away
  MAX_AWAY_SEC: 28800,     // Max 8 hours cap
  EFFICIENCY: 0.5,         // 50% of active rate while offline

  isOpen: false,
  pendingData: null,
  waitTimer: null,
  saveTimer: null,
  overlayEl: null,

  isZoneUnlocked(cafeData, zone) {
    if (!zone || zone === 1) return true;
    const exp = cafeData && cafeData.expansions;
    if (!exp) return false;
    if (zone === 2) return Boolean(exp.zone2);
    if (zone === 3) return Boolean(exp.zone3);
    if (zone === 4) return Boolean(exp.zone4);
    return false;
  },

  calcCafeRate(cafeCfg, cafeData) {
    if (
      typeof BackgroundCafeIncome !== "undefined" &&
      typeof BackgroundCafeIncome.getCafeIncomePerSec === "function"
    ) {
      return BackgroundCafeIncome.getCafeIncomePerSec(cafeCfg, cafeData);
    }

    if (!cafeCfg || !cafeData || !cafeData.unlocked) return 0;
    let perSec = 0;
    const im = cafeCfg.incomeMult || 1;
    const acLvl = (cafeData.cafe && cafeData.cafe.ac) || 0;
    const acMult = 1 + acLvl * 0.1;

    (cafeData.stations || []).forEach((st) => {
      if (!st || !st.unlocked) return;
      const stCfg = GAME_CONFIG.STATIONS[st.id];
      if (!stCfg || !this.isZoneUnlocked(cafeData, stCfg.zone)) return;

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
      const cycleSec = Math.max(2, playTime + Math.max(1.5, 4.5 - cashierLvl * 0.5));

      perSec += sessionIncome / cycleSec;
    });

    if (cafeData.snackBarLevel > 0 && GAME_CONFIG.SNACK_BAR) {
      const sb = GAME_CONFIG.SNACK_BAR;
      const snackIncome = sb.baseIncome * im * (1 + (cafeData.snackBarLevel - 1) * 0.45);
      const snacksUpg = (cafeData.cafe && cafeData.cafe.snacks) || 0;
      perSec += snackIncome / Math.max(5, 14 - snacksUpg * 1.2);
    }

    return perSec;
  },

  getAllUnlockedRate() {
    if (
      typeof GameState === "undefined" ||
      !GameState.root ||
      !GameState.root.cafes ||
      typeof GAME_CONFIG === "undefined" ||
      !GAME_CONFIG.CAFES
    ) {
      return { totalRate: 0, cafeCount: 0 };
    }

    let totalRate = 0;
    let cafeCount = 0;

    GAME_CONFIG.CAFES.forEach((cfg) => {
      const cafeData = GameState.root.cafes[cfg.id];
      if (!cafeData || !cafeData.unlocked) return;
      const rate = this.calcCafeRate(cfg, cafeData);
      if (rate > 0) {
        totalRate += rate;
        cafeCount += 1;
      }
    });

    return { totalRate, cafeCount };
  },

  formatDuration(sec) {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    if (h > 0) return `${h}h ${m}m`;
    return `${Math.max(1, m)}m`;
  },

  stampNow() {
    try {
      localStorage.setItem(this.KEY, String(Date.now()));
    } catch {}
  },

  injectStyles() {
    if (document.getElementById("offline-modal-style")) return;
    const style = document.createElement("style");
    style.id = "offline-modal-style";
    style.textContent = `
      #offline-modal-backdrop {
        position: fixed;
        inset: 0;
        z-index: 9500;
        background: rgba(5, 8, 20, 0.78);
        backdrop-filter: blur(6px);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
        font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        animation: offFadeIn 0.25s ease;
      }

      .offline-card {
        width: min(350px, 100%);
        background: linear-gradient(160deg, #131c36 0%, #0b1022 100%);
        border: 2px solid #00f0ff;
        border-radius: 22px;
        padding: 20px 18px 18px;
        color: #ffffff;
        text-align: center;
        box-shadow:
          0 16px 40px rgba(0, 0, 0, 0.65),
          0 0 28px rgba(0, 240, 255, 0.28);
        animation: offPopIn 0.28s ease;
      }

      .offline-badge {
        display: inline-block;
        padding: 4px 12px;
        border-radius: 999px;
        background: rgba(0, 240, 255, 0.16);
        border: 1px solid rgba(0, 240, 255, 0.5);
        color: #00f0ff;
        font-size: 11px;
        font-weight: 900;
        letter-spacing: 1px;
      }

      .offline-title {
        margin-top: 10px;
        font-size: 22px;
        font-weight: 900;
        color: #ffffff;
      }

      .offline-sub {
        margin-top: 4px;
        font-size: 12.5px;
        color: #94a3b8;
        line-height: 1.4;
      }

      .offline-amount-box {
        margin: 16px 0 18px;
        padding: 14px 12px;
        border-radius: 16px;
        background: rgba(250, 204, 21, 0.1);
        border: 1.5px solid rgba(250, 204, 21, 0.55);
      }

      .offline-amount {
        font-size: 32px;
        font-weight: 900;
        color: #facc15;
        text-shadow: 0 0 16px rgba(250, 204, 21, 0.45);
      }

      .offline-cap-note {
        margin-top: 3px;
        font-size: 11px;
        font-weight: 700;
        color: #cbd5e1;
      }

      .offline-btn-2x {
        width: 100%;
        padding: 13px 14px;
        border: none;
        border-radius: 14px;
        background: linear-gradient(180deg, #ff3fa4 0%, #c026d3 100%);
        box-shadow: 0 4px 0 #701a75, 0 0 18px rgba(255, 46, 151, 0.4);
        color: #ffffff;
        font-size: 14.5px;
        font-weight: 900;
        cursor: pointer;
        margin-bottom: 10px;
      }

      .offline-btn-2x:active {
        transform: translateY(2px);
      }

      .offline-btn-claim {
        width: 100%;
        padding: 11px 14px;
        border: none;
        border-radius: 14px;
        background: linear-gradient(180deg, #22c55e 0%, #15803d 100%);
        box-shadow: 0 4px 0 #14532d;
        color: #ffffff;
        font-size: 13.5px;
        font-weight: 900;
        cursor: pointer;
      }

      .offline-btn-claim:active {
        transform: translateY(2px);
      }

      @keyframes offFadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
      }

      @keyframes offPopIn {
        from { opacity: 0; transform: scale(0.9); }
        to { opacity: 1; transform: scale(1); }
      }
    `;
    document.head.appendChild(style);
  },

  showModal(earned, awaySec, cafeCount, capped) {
    if (this.isOpen) return;
    this.isOpen = true;
    this.injectStyles();

    const amtText = "$" + GameState.formatCash(earned);
    const amt2xText = "$" + GameState.formatCash(earned * 2);
    const timeText = this.formatDuration(awaySec) + (capped ? " (8h Max)" : "");
    const cafeLabel = cafeCount > 1 ? `${cafeCount} Cafes` : "Your Cafe";

    const backdrop = document.createElement("div");
    backdrop.id = "offline-modal-backdrop";
    backdrop.innerHTML = `
      <div class="offline-card">
        <div class="offline-badge">🌙 WELCOME BACK</div>
        <div class="offline-title">Offline Earnings Ready!</div>
        <div class="offline-sub">
          ${cafeLabel} earned cash while you were away for <b>${timeText}</b>.
        </div>
        <div class="offline-amount-box">
          <div class="offline-amount">+${amtText}</div>
          <div class="offline-cap-note">50% Offline Auto-Income • All Unlocked Cafes</div>
        </div>
        <button id="offline-claim-2x" class="offline-btn-2x">📺 WATCH AD • CLAIM 2X (+${amt2xText})</button>
        <button id="offline-claim-1x" class="offline-btn-claim">Collect +${amtText}</button>
      </div>
    `;

    document.body.appendChild(backdrop);
    this.overlayEl = backdrop;

    const finishClaim = (finalAmount, label) => {
      GameState.addCash(finalAmount);
      GameState.save();
      this.stampNow();
      this.pendingData = null;
      this.isOpen = false;

      if (typeof SoundFX !== "undefined" && typeof SoundFX.playCheckIn === "function") {
        SoundFX.playCheckIn();
      }
      if (typeof AdsManager !== "undefined" && typeof AdsManager.showStatus === "function") {
        AdsManager.showStatus(`${label}: +$${GameState.formatCash(finalAmount)}!`, 3500);
      }

      if (this.overlayEl && this.overlayEl.parentNode) {
        this.overlayEl.remove();
      }
      this.overlayEl = null;
    };

    document.getElementById("offline-claim-1x").addEventListener("click", () => {
      finishClaim(earned, "💰 Offline Bonus Claimed");
    });

    document.getElementById("offline-claim-2x").addEventListener("click", () => {
      if (typeof AdsManager !== "undefined" && typeof AdsManager.showRewarded === "function") {
        AdsManager.showRewarded("2X Offline Earnings", () => {
          finishClaim(earned * 2, "🔥 2X Offline Bonus Claimed");
        });
      } else {
        finishClaim(earned * 2, "🔥 2X Offline Bonus Claimed");
      }
    });
  },

  waitForSplashThenShow() {
    if (!this.pendingData || this.isOpen) return;
    if (this.waitTimer) clearInterval(this.waitTimer);

    const tryShow = () => {
      const splash = document.getElementById("splash-intro");
      if (!splash) {
        if (this.waitTimer) clearInterval(this.waitTimer);
        this.waitTimer = null;
        if (this.pendingData && !this.isOpen) {
          const d = this.pendingData;
          this.showModal(d.earned, d.awaySec, d.cafeCount, d.capped);
        }
      }
    };

    tryShow();
    if (this.pendingData && !this.isOpen) {
      this.waitTimer = setInterval(tryShow, 350);
    }
  },

  checkOffline() {
    if (this.isOpen || this.pendingData) return;

    const raw = localStorage.getItem(this.KEY);
    const now = Date.now();
    if (!raw) {
      this.stampNow();
      return;
    }

    const lastTs = parseInt(raw, 10);
    if (!Number.isFinite(lastTs) || lastTs <= 0 || lastTs > now) {
      this.stampNow();
      return;
    }

    const elapsedSec = Math.floor((now - lastTs) / 1000);
    if (elapsedSec < this.MIN_AWAY_SEC) {
      this.stampNow();
      return;
    }

    const { totalRate, cafeCount } = this.getAllUnlockedRate();
    if (totalRate <= 0) {
      this.stampNow();
      return;
    }

    const capped = elapsedSec > this.MAX_AWAY_SEC;
    const awaySec = Math.min(elapsedSec, this.MAX_AWAY_SEC);
    const earned = Math.floor(totalRate * awaySec * this.EFFICIENCY);

    if (earned < 5) {
      this.stampNow();
      return;
    }

    this.pendingData = { earned, awaySec, cafeCount, capped };
    this.waitForSplashThenShow();
  },

  init() {
    this.checkOffline();

    if (this.saveTimer) clearInterval(this.saveTimer);
    this.saveTimer = setInterval(() => {
      if (!this.isOpen && !this.pendingData && !document.hidden) {
        this.stampNow();
      }
    }, 5000);

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        if (!this.isOpen && !this.pendingData) this.stampNow();
      } else {
        setTimeout(() => this.checkOffline(), 400);
      }
    });

    window.addEventListener("pagehide", () => {
      if (!this.isOpen && !this.pendingData) this.stampNow();
    });

    window.addEventListener("beforeunload", () => {
      if (!this.isOpen && !this.pendingData) this.stampNow();
    });
  }
};

window.addEventListener("DOMContentLoaded", () => {
  setTimeout(() => OfflineEarnings.init(), 900);
});
