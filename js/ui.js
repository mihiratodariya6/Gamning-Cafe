const UI = {
  activeTab: null,
  activeStationId: null,
  cashEl: null,
  cafeNameEl: null,
  drawerEl: null,
  titleEl: null,
  listEl: null,
  stationSheetEl: null,
  stNameEl: null,
  stLvlEl: null,
  stStatsEl: null,
  stPartsListEl: null,
  worldMapEl: null,
  mapListEl: null,
  soundBtn: null,
  vipModalEl: null,
  vipRewardEl: null,

  missionBarEl: null,
  missionTitleEl: null,
  missionProgEl: null,
  missionRewardEl: null,
  rushBtnEl: null,
  rushFillEl: null,
  rushLabelEl: null,

  adBoostBtn: null,
  adBoostLabel: null,
  adCashBtn: null,
  adCashLabel: null,
  adRushBtn: null,
  adRushLabel: null,
  lastWidgetHash: "",

  TITLES: {
    stations: "🖥️ Gaming Setups",
    staff: "🧑‍💻 Hire Staff",
    cafe: "🏗️ Expand & Upgrades"
  },

  init() {
    AdsManager.init();

    this.cashEl = document.getElementById("cash-display");
    this.cafeNameEl = document.getElementById("cafe-name-display");
    this.drawerEl = document.getElementById("shop-drawer");
    this.titleEl = document.getElementById("drawer-title");
    this.listEl = document.getElementById("shop-list");

    this.stationSheetEl = document.getElementById("station-sheet");
    this.stNameEl = document.getElementById("st-sheet-name");
    this.stLvlEl = document.getElementById("st-sheet-lvl");
    this.stStatsEl = document.getElementById("st-sheet-stats");
    this.stPartsListEl = document.getElementById("st-parts-list");

    this.worldMapEl = document.getElementById("world-map-modal");
    this.mapListEl = document.getElementById("map-list");

    this.missionBarEl = document.getElementById("mission-bar");
    this.missionTitleEl = document.getElementById("mission-title");
    this.missionProgEl = document.getElementById("mission-prog");
    this.missionRewardEl = document.getElementById("mission-reward");

    this.rushBtnEl = document.getElementById("rush-btn");
    this.rushFillEl = document.getElementById("rush-fill");
    this.rushLabelEl = document.getElementById("rush-label");

    this.adBoostBtn = document.getElementById("ad-boost-btn");
    this.adBoostLabel = document.getElementById("ad-boost-label");
    this.adCashBtn = document.getElementById("ad-cash-btn");
    this.adCashLabel = document.getElementById("ad-cash-label");
    this.adRushBtn = document.getElementById("ad-rush-btn");
    this.adRushLabel = document.getElementById("ad-rush-label");

    this.soundBtn = document.getElementById("sound-btn");
    this.vipModalEl = document.getElementById("vip-modal");
    this.vipRewardEl = document.getElementById("vip-reward-amount");

    this.soundBtn.textContent = SoundFX.muted ? "🔇" : "🔊";
    this.soundBtn.addEventListener("click", () => {
      SoundFX.unlock();
      const muted = SoundFX.toggleMute();
      this.soundBtn.textContent = muted ? "🔇" : "🔊";
    });

    // STEP 5: Left-Side Voluntary Ad Buttons
    this.adBoostBtn.addEventListener("click", () => {
      SoundFX.unlock();
      AdsManager.showRewarded("⚡ 2X Cash Boost (+3 Min)", () => {
        Entities.activateAdBoost();
        this.updateLiveWidgets(true);
      });
    });

    this.adCashBtn.addEventListener("click", () => {
      SoundFX.unlock();
      if (Entities.freeCashCooldown > 0) return;
      const amt = Entities.getFreeCashAmount();
      AdsManager.showRewarded(`🎁 Free $${GameState.formatCash(amt)} Cash`, () => {
        Entities.claimFreeCashAd();
        this.renderAll();
      });
    });

    this.adRushBtn.addEventListener("click", () => {
      SoundFX.unlock();
      if (Entities.isRushActive()) return;
      AdsManager.showRewarded("🔥 Instant Esports Rush 2X", () => {
        Entities.activateRush(true);
        this.updateLiveWidgets(true);
      });
    });

    document.getElementById("map-dock-btn").addEventListener("click", () => {
      SoundFX.unlock();
      this.openWorldMap();
    });
    document.getElementById("cafe-name-btn").addEventListener("click", () => {
      SoundFX.unlock();
      this.openWorldMap();
    });
    document.getElementById("close-map-btn").addEventListener("click", () => this.closeWorldMap());

    this.missionBarEl.addEventListener("click", () => {
      SoundFX.unlock();
      if (!GameState.isMissionReady()) return;
      const claimed = GameState.claimCurrentMission();
      if (claimed) {
        SoundFX.playMissionClaim();
        Renderer.spawnCoins(0, 0, 14);
        Renderer.spawnBurst(0, 0, "confetti", 22);
        Entities.addFloatingText(0, 0, `🎯 +$${GameState.formatCash(claimed.reward)}!`, "#22ff88");
        this.renderAll();
      }
    });

    this.rushBtnEl.addEventListener("click", () => {
      SoundFX.unlock();
      if (Entities.activateRush(false)) this.updateLiveWidgets(true);
    });

    document.querySelectorAll(".dock-btn[data-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        SoundFX.unlock();
        const tab = btn.dataset.tab;
        this.closeStationSheet();
        if (this.activeTab === tab && !this.drawerEl.classList.contains("hidden")) {
          this.closeDrawer();
        } else {
          this.openDrawer(tab);
        }
      });
    });

    document.getElementById("close-drawer").addEventListener("click", () => this.closeDrawer());
    document.getElementById("close-station-sheet").addEventListener("click", () => this.closeStationSheet());

    // VIP Sponsor Outside -> Real Rewarded Ad
    document.getElementById("vip-claim-btn").addEventListener("click", () => {
      SoundFX.unlock();
      const reward = GameState.getVipAdReward();
      this.closeVipModal();
      AdsManager.showRewarded(`👑 VIP Bonus +$${GameState.formatCash(reward)}`, () => {
        Entities.claimOutsideVipBonus();
        this.renderAll();
      });
    });

    document.getElementById("vip-close-btn").addEventListener("click", () => this.closeVipModal());

    document.getElementById("reset-btn").addEventListener("click", () => {
      if (confirm("Reset ALL Cafes and progress?")) {
        this.closeStationSheet();
        this.closeDrawer();
        this.closeWorldMap();
        GameState.reset();
        Entities.reset(false);
        Renderer.syncUpgrades();
        Renderer.resetCameraView();
        this.renderAll();
      }
    });

    this.renderAll();
  },

  formatMMSS(totalSeconds) {
    const s = Math.max(0, Math.ceil(totalSeconds));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${m}:${rem < 10 ? "0" : ""}${rem}`;
  },

  openWorldMap() {
    this.closeDrawer();
    this.closeStationSheet();
    this.worldMapEl.classList.remove("hidden");
    this.renderWorldMap();
  },

  closeWorldMap() {
    this.worldMapEl.classList.add("hidden");
  },

  renderWorldMap() {
    this.mapListEl.innerHTML = "";
    const activeId = GameState.root.activeCafeId;

    GAME_CONFIG.CAFES.forEach((cafe) => {
      const unlocked = GameState.isCafeUnlocked(cafe.id);
      const isCurrent = cafe.id === activeId;
      const setupsOwned = GameState.getCafeUnlockedSetupCount(cafe.id);

      const item = document.createElement("div");
      item.className = "map-cafe-item" + (isCurrent ? " active-cafe" : "");

      const top = document.createElement("div");
      top.className = "map-cafe-top";
      top.innerHTML = `
        <div class="map-cafe-left">
          <div class="map-icon-badge" style="background:${cafe.badgeBg}">${cafe.icon}</div>
          <div>
            <div class="map-cafe-title">${cafe.name}</div>
            <div class="map-cafe-desc">${cafe.desc}</div>
          </div>
        </div>
        <span class="map-mult-pill">${cafe.incomeMult}x CASH</span>
      `;

      const footer = document.createElement("div");
      footer.className = "map-cafe-footer";

      const status = document.createElement("span");
      status.className = "map-status-text";
      status.textContent = unlocked
        ? `Setups Owned: ${setupsOwned} / ${GAME_CONFIG.STATIONS.length}`
        : `Unlock Cost: $${GameState.formatCash(cafe.unlockCost)}`;

      const btn = document.createElement("button");
      if (isCurrent) {
        btn.className = "map-action-btn current-btn";
        btn.textContent = "📍 CURRENT";
        btn.disabled = true;
      } else if (unlocked) {
        btn.className = "map-action-btn travel-btn";
        btn.textContent = "✈️ Switch";
        btn.addEventListener("click", () => this.handleCafeTravel(cafe.id, false));
      } else {
        btn.className = "map-action-btn unlock-cafe-btn";
        btn.textContent = `🔓 $${GameState.formatCash(cafe.unlockCost)}`;
        btn.dataset.cost = cafe.unlockCost;
        btn.disabled = GameState.data.cash < cafe.unlockCost;
        btn.addEventListener("click", () => this.handleCafeTravel(cafe.id, true));
      }

      footer.appendChild(status);
      footer.appendChild(btn);
      item.appendChild(top);
      item.appendChild(footer);
      this.mapListEl.appendChild(item);
    });
  },

  handleCafeTravel(cafeId, isUnlock) {
    const ok = isUnlock ? GameState.unlockCafe(cafeId) : GameState.switchCafe(cafeId);
    if (!ok) {
      SoundFX.playError();
      return;
    }

    const cfg = GameState.getActiveCafeConfig();
    Entities.reset(true); // Keep active 2X Ad Boost across cafes!
    Renderer.syncUpgrades();
    Renderer.resetCameraView();
    Renderer.spawnBurst(0.5, 0, "confetti", 32);

    if (isUnlock) {
      SoundFX.playRushStart();
      Entities.addFloatingText(0.5, 0, `${cfg.icon} ${cfg.shortName} OPEN!`, "#fde047");
    } else {
      SoundFX.playUnlock();
      Entities.addFloatingText(0.5, 0, `${cfg.icon} ${cfg.shortName}`, "#38bdf8");
      AdsManager.showInterstitialIfReady();
    }

    this.closeWorldMap();
    this.renderAll();
  },

  updateLiveWidgets(force = false) {
    const m = GameState.getCurrentMission();
    const prog = Math.min(m.target, GameState.getMissionProgress(m));
    const ready = prog >= m.target;
    const rushSec = Math.ceil(Entities.rushTimer);
    const boostSec = Math.ceil(Entities.adBoostTimer);
    const cashCd = Math.ceil(Entities.freeCashCooldown);
    const freeAmt = Entities.getFreeCashAmount();
    const hypePct = Math.floor(GameState.data.hype || 0);

    const hash = `${GameState.root.activeCafeId}_${m.id}_${prog}_${ready}_${rushSec}_${boostSec}_${cashCd}_${freeAmt}_${hypePct}`;
    if (!force && hash === this.lastWidgetHash) return;
    this.lastWidgetHash = hash;

    // 1. Mission Bar
    this.missionTitleEl.textContent = m.title;
    this.missionProgEl.textContent = ready ? "Completed! Tap to Claim" : `${prog} / ${m.target}`;
    this.missionRewardEl.textContent = ready
      ? `CLAIM +$${GameState.formatCash(m.reward)}`
      : `+$${GameState.formatCash(m.reward)}`;
    this.missionBarEl.classList.toggle("claimable", ready);

    // 2. Right Esports Rush Button
    if (rushSec > 0) {
      const pct = (Entities.rushTimer / GAME_CONFIG.RUSH.duration) * 100;
      this.rushBtnEl.disabled = true;
      this.rushBtnEl.className = "rush-btn active";
      this.rushFillEl.style.width = `${pct}%`;
      this.rushLabelEl.textContent = `🔥 ${Entities.getTotalCashMultiplier()}X • ${rushSec}s`;
    } else if (hypePct >= 100) {
      this.rushBtnEl.disabled = false;
      this.rushBtnEl.className = "rush-btn ready";
      this.rushFillEl.style.width = "100%";
      this.rushLabelEl.textContent = "🔥 RUSH 2X!";
    } else {
      this.rushBtnEl.disabled = true;
      this.rushBtnEl.className = "rush-btn";
      this.rushFillEl.style.width = `${hypePct}%`;
      this.rushLabelEl.textContent = `🔥 HYPE ${hypePct}%`;
    }

    // 3. Left Ad Boost Pills
    if (boostSec > 0) {
      this.adBoostBtn.className = "ad-pill boost-pill active-boost";
      this.adBoostLabel.textContent = `⚡ 2X • ${this.formatMMSS(boostSec)}`;
    } else {
      this.adBoostBtn.className = "ad-pill boost-pill";
      this.adBoostLabel.textContent = "⚡ 2X CASH (3m)";
    }

    if (cashCd > 0) {
      this.adCashBtn.disabled = true;
      this.adCashLabel.textContent = `🎁 Wait ${cashCd}s`;
    } else {
      this.adCashBtn.disabled = false;
      this.adCashLabel.textContent = `🎁 +$${GameState.formatCash(freeAmt)}`;
    }

    this.adRushBtn.disabled = rushSec > 0;
    this.adRushLabel.textContent = rushSec > 0 ? `🔥 ACTIVE ${rushSec}s` : "🔥 FREE RUSH";
  },

  openStationSheet(stationId) {
    this.closeDrawer();
    this.activeStationId = stationId;
    this.stationSheetEl.classList.remove("hidden");
    this.renderStationSheet();
  },

  closeStationSheet() {
    this.activeStationId = null;
    this.stationSheetEl.classList.add("hidden");
  },

  renderStationSheet() {
    if (this.activeStationId === null) return;
    const cfg = GAME_CONFIG.STATIONS[this.activeStationId];
    const partsCfg = GameState.getStationPartsConfig(cfg.id);

    const lvl = GameState.getStationLevel(cfg.id);
    const maxLvl = GameState.getStationMaxLevel(cfg.id);
    const income = GameState.getStationIncome(cfg.id);
    const totalPct = GameState.getStationTotalIncomePct(cfg.id);
    const playTime = GameState.getStationPlayTime(cfg.id);

    this.stNameEl.textContent = cfg.name;
    this.stLvlEl.textContent = lvl >= maxLvl ? "MAX LVL" : `LV. ${lvl} / ${maxLvl}`;
    this.stStatsEl.innerHTML = `
      <span>💵 $${GameState.formatCash(income)}/game (+${totalPct}%)</span>
      <span>⏱️ ${playTime}s Play Time</span>
    `;

    this.stPartsListEl.innerHTML = "";

    partsCfg.forEach((pCfg) => {
      const pLvl = GameState.getPartLevel(cfg.id, pCfg.id);
      const isMax = pLvl >= pCfg.maxLevel;
      const tierName = GAME_CONFIG.PART_TIERS[Math.min(GAME_CONFIG.PART_TIERS.length - 1, pLvl - 1)];
      const nextPct = GameState.getPartNextIncomePct(cfg.id, pCfg.id);
      const cost = GameState.getPartUpgradeCost(cfg.id, pCfg.id);

      const card = document.createElement("div");
      card.className = "part-card";

      const left = document.createElement("div");
      left.className = "part-left";
      left.innerHTML = `
        <div class="part-icon-box">${pCfg.icon}</div>
        <div class="card-info">
          <div class="card-title">${pCfg.name} <span class="part-tier-tag">${tierName}</span></div>
          <div class="card-sub">${
            isMax
              ? `Lv.${pLvl}/${pCfg.maxLevel} • Maxed Out`
              : `Lv.${pLvl}/${pCfg.maxLevel} • Next: +${nextPct}% Cash &amp; Faster`
          }</div>
        </div>
      `;

      const btn = document.createElement("button");
      btn.className = "buy-btn" + (isMax ? "" : " unlock-btn");
      if (isMax) {
        btn.textContent = "MAXED";
        btn.disabled = true;
      } else {
        btn.textContent = `Up $${GameState.formatCash(cost)}`;
        btn.dataset.cost = cost;
        btn.disabled = GameState.data.cash < cost;
        btn.addEventListener("click", () => {
          const res = GameState.upgradeStationPart(cfg.id, pCfg.id);
          if (res) {
            SoundFX.playUnlock();
            Renderer.syncUpgrades();
            Renderer.triggerPop(cfg.id);
            Renderer.spawnBurst(cfg.x, cfg.z, "confetti", 14);
            Entities.addFloatingText(
              cfg.x,
              cfg.z,
              `${res.partCfg.icon} LV.${res.newLevel} (+${res.gainPct}%)`,
              "#22ff88"
            );
            this.renderAll();
          }
        });
      }

      card.appendChild(left);
      card.appendChild(btn);
      this.stPartsListEl.appendChild(card);
    });
  },

  openVipModal() {
    if (!Entities.outsideVip || Entities.outsideVip.state !== "waiting_outside") return;
    Entities.vipModalOpen = true;
    this.vipRewardEl.textContent = `+$${GameState.formatCash(GameState.getVipAdReward())}`;
    this.vipModalEl.classList.remove("hidden");
  },

  closeVipModal() {
    Entities.vipModalOpen = false;
    this.vipModalEl.classList.add("hidden");
  },

  openDrawer(tab) {
    this.activeTab = tab;
    this.titleEl.textContent = this.TITLES[tab];
    this.drawerEl.classList.remove("hidden");
    this.renderShop();
  },

  closeDrawer() {
    this.drawerEl.classList.add("hidden");
  },

  renderAll() {
    const activeCafe = GameState.getActiveCafeConfig();
    if (this.cafeNameEl) this.cafeNameEl.textContent = activeCafe.shortName;
    this.updateCash();
    this.updateLiveWidgets(true);
    if (this.activeTab && !this.drawerEl.classList.contains("hidden")) this.renderShop();
    if (this.activeStationId !== null && !this.stationSheetEl.classList.contains("hidden")) {
      this.renderStationSheet();
    }
    if (!this.worldMapEl.classList.contains("hidden")) this.renderWorldMap();
  },

  updateCash() {
    this.cashEl.textContent = GameState.formatCash(GameState.data.cash);
    this.refreshButtonStates();
    this.updateRedDots();
  },

  updateRedDots() {
    const cash = GameState.data.cash;

    const canStation = GAME_CONFIG.STATIONS.some((cfg) => {
      if (!GameState.isStationZoneUnlocked(cfg.id)) return false;
      const st = GameState.data.stations[cfg.id];
      if (!st.unlocked) return cash >= GameState.getStationUnlockCost(cfg.id);
      return GameState.getStationPartsConfig(cfg.id).some((p) => {
        const lvl = GameState.getPartLevel(cfg.id, p.id);
        return lvl < p.maxLevel && cash >= GameState.getPartUpgradeCost(cfg.id, p.id);
      });
    });

    const canStaff = GAME_CONFIG.STAFF.some((cfg) => {
      const lvl = GameState.data.staff[cfg.id];
      return lvl < cfg.maxLevel && cash >= GameState.getStaffCost(cfg.id);
    });

    const canExpand = ["zone2", "zone3", "zone4"].some(
      (id) => !GameState.data.expansions[id] && cash >= GameState.getExpansionCost(id)
    );

    const canSnackBar =
      GameState.data.snackBarLevel < GAME_CONFIG.SNACK_BAR.maxLevel &&
      cash >= GameState.getSnackBarCost();

    const canCafe =
      canExpand ||
      canSnackBar ||
      GAME_CONFIG.CAFE_UPGRADES.some((cfg) => {
        const lvl = GameState.data.cafe[cfg.id];
        return lvl < cfg.maxLevel && cash >= GameState.getCafeUpgradeCost(cfg.id);
      });

    const canUnlockMap = GAME_CONFIG.CAFES.some(
      (c) => !GameState.isCafeUnlocked(c.id) && cash >= c.unlockCost
    );

    document.getElementById("dot-stations").classList.toggle("show", canStation);
    document.getElementById("dot-staff").classList.toggle("show", canStaff);
    document.getElementById("dot-cafe").classList.toggle("show", canCafe);
    document.getElementById("dot-map").classList.toggle("show", canUnlockMap);
  },

  refreshButtonStates() {
    document.querySelectorAll(".buy-btn[data-cost], .map-action-btn[data-cost]").forEach((btn) => {
      btn.disabled = GameState.data.cash < Number(btn.dataset.cost);
    });
  },

  buyExpansion(expId) {
    const exp = GAME_CONFIG.EXPANSIONS[expId];
    if (!exp || GameState.data.expansions[expId]) return false;

    const cost = GameState.getExpansionCost(expId);
    if (!GameState.spendCash(cost)) {
      SoundFX.playError();
      Entities.addFloatingText(exp.x, exp.z, `Need $${GameState.formatCash(cost)}`, "#ffd166");
      return false;
    }

    GameState.data.expansions[expId] = true;
    GameState.save();
    SoundFX.playUnlock();
    Renderer.syncUpgrades();
    Renderer.triggerExpansionPop(expId);
    Renderer.spawnBurst(exp.x, exp.z, "confetti", 35);
    Entities.addFloatingText(exp.x, exp.z, `🏗️ ${exp.shortLabel} OPEN!`, "#ffe259");
    this.renderAll();
    return true;
  },

  buySnackBar() {
    const sb = GAME_CONFIG.SNACK_BAR;
    if (GameState.data.snackBarLevel >= sb.maxLevel) return false;
    const cost = GameState.getSnackBarCost();
    if (!GameState.spendCash(cost)) {
      SoundFX.playError();
      Entities.addFloatingText(sb.x, sb.z, `Need $${GameState.formatCash(cost)}`, "#ffd166");
      return false;
    }

    const wasLocked = GameState.data.snackBarLevel === 0;
    GameState.data.snackBarLevel += 1;
    GameState.save();
    SoundFX.playUnlock();
    Renderer.syncUpgrades();
    Renderer.triggerSnackPop();
    Renderer.spawnBurst(sb.x, sb.z, "confetti", 18);
    Entities.addFloatingText(
      sb.x,
      sb.z,
      wasLocked ? "☕ COFFEE BAR OPEN!" : `☕ BAR LV.${GameState.data.snackBarLevel}!`,
      "#facc15"
    );
    this.renderAll();
    return true;
  },

  renderShop() {
    this.listEl.innerHTML = "";

    if (this.activeTab === "stations") {
      GAME_CONFIG.STATIONS.forEach((cfg) => {
        if (!GameState.isStationZoneUnlocked(cfg.id)) return;
        const st = GameState.data.stations[cfg.id];
        if (!st.unlocked) {
          const unlockCost = GameState.getStationUnlockCost(cfg.id);
          const previewIncome = GameState.getStationIncome(cfg.id);
          const previewTime = GameState.getStationPlayTime(cfg.id);
          this.appendCard(
            cfg.name,
            `💵 $${GameState.formatCash(previewIncome)}/game • ⏱️ ${previewTime}s`,
            `Unlock $${GameState.formatCash(unlockCost)}`,
            unlockCost,
            "unlock-btn",
            () => {
              if (GameState.spendCash(unlockCost)) {
                st.unlocked = true;
                SoundFX.playUnlock();
                Renderer.syncUpgrades();
                Renderer.triggerPop(cfg.id);
                Renderer.spawnBurst(cfg.x, cfg.z, "confetti", 18);
                Entities.addFloatingText(cfg.x, cfg.z, "UNLOCKED!", "#22ff88");
                this.renderAll();
              }
            }
          );
        } else {
          const lvl = GameState.getStationLevel(cfg.id);
          const maxLvl = GameState.getStationMaxLevel(cfg.id);
          const income = GameState.getStationIncome(cfg.id);
          const playTime = GameState.getStationPlayTime(cfg.id);

          const card = document.createElement("div");
          card.className = "shop-card";

          const info = document.createElement("div");
          info.className = "card-info";
          info.innerHTML = `
            <div class="card-title">${cfg.name} (Lv.${lvl}/${maxLvl})</div>
            <div class="card-sub">💵 $${GameState.formatCash(income)}/game • ⏱️ ${playTime}s</div>
          `;

          const btn = document.createElement("button");
          btn.className = "buy-btn parts-btn";
          btn.textContent = "🔧 Parts";
          btn.addEventListener("click", () => this.openStationSheet(cfg.id));

          card.appendChild(info);
          card.appendChild(btn);
          this.listEl.appendChild(card);
        }
      });
    } else if (this.activeTab === "staff") {
      GAME_CONFIG.STAFF.forEach((cfg) => {
        const lvl = GameState.data.staff[cfg.id];
        const isMax = lvl >= cfg.maxLevel;
        const cost = GameState.getStaffCost(cfg.id);
        this.appendCard(
          `${cfg.name} ${lvl > 0 ? `(Lv.${lvl})` : ""}`,
          cfg.desc,
          isMax ? "MAXED" : `${lvl === 0 ? "Hire" : "Up"} $${GameState.formatCash(cost)}`,
          isMax ? null : cost,
          lvl === 0 ? "unlock-btn" : "",
          () => {
            if (!isMax && GameState.spendCash(cost)) {
              GameState.data.staff[cfg.id] += 1;
              SoundFX.playUnlock();
              Renderer.syncUpgrades();
              this.renderAll();
            }
          }
        );
      });
    } else if (this.activeTab === "cafe") {
      ["zone2", "zone3", "zone4"].forEach((id) => {
        const exp = GAME_CONFIG.EXPANSIONS[id];
        const unlocked = Boolean(GameState.data.expansions[id]);
        const cost = GameState.getExpansionCost(id);
        this.appendCard(
          `🏗️ ${exp.name}`,
          exp.desc,
          unlocked ? "EXPANDED ✓" : `Expand $${GameState.formatCash(cost)}`,
          unlocked ? null : cost,
          "expand-btn",
          () => this.buyExpansion(id),
          !unlocked
        );
      });

      const sb = GAME_CONFIG.SNACK_BAR;
      const sbLvl = GameState.data.snackBarLevel;
      const sbMax = sbLvl >= sb.maxLevel;
      const sbCost = GameState.getSnackBarCost();
      const sbIncome = GameState.getSnackBarIncome();
      this.appendCard(
        `☕ ${sb.name} ${sbLvl > 0 ? `(Lv.${sbLvl}/${sb.maxLevel})` : ""}`,
        sbLvl === 0 ? sb.desc : `Earns $${GameState.formatCash(sbIncome)} per coffee/snack order`,
        sbMax ? "MAXED" : `${sbLvl === 0 ? "Open" : "Up"} $${GameState.formatCash(sbCost)}`,
        sbMax ? null : sbCost,
        "snack-btn",
        () => this.buySnackBar(),
        sbLvl === 0
      );

      GAME_CONFIG.CAFE_UPGRADES.forEach((cfg) => {
        const lvl = GameState.data.cafe[cfg.id];
        const isMax = lvl >= cfg.maxLevel;
        const cost = GameState.getCafeUpgradeCost(cfg.id);
        this.appendCard(
          `${cfg.name} (Lv.${lvl}/${cfg.maxLevel})`,
          cfg.desc,
          isMax ? "MAXED" : `Up $${GameState.formatCash(cost)}`,
          isMax ? null : cost,
          "",
          () => {
            if (!isMax && GameState.spendCash(cost)) {
              GameState.data.cafe[cfg.id] += 1;
              SoundFX.playUnlock();
              Renderer.syncUpgrades();
              this.renderAll();
            }
          }
        );
      });
    }
  },

  appendCard(title, sub, btnText, cost, btnClass, onClick, highlight = false) {
    const card = document.createElement("div");
    card.className = "shop-card" + (highlight ? " highlight-card" : "");

    const info = document.createElement("div");
    info.className = "card-info";
    info.innerHTML = `<div class="card-title">${title}</div><div class="card-sub">${sub}</div>`;

    const btn = document.createElement("button");
    btn.className = "buy-btn" + (btnClass ? " " + btnClass : "");
    btn.textContent = btnText;

    if (cost === null) {
      btn.disabled = true;
    } else {
      btn.dataset.cost = cost;
      btn.disabled = GameState.data.cash < cost;
      btn.addEventListener("click", onClick);
    }

    card.appendChild(info);
    card.appendChild(btn);
    this.listEl.appendChild(card);
  }
};