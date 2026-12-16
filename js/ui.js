const UI = {
  activeTab: null,
  activeStationId: null,
  cashEl: null,
  drawerEl: null,
  titleEl: null,
  listEl: null,
  stationSheetEl: null,
  stNameEl: null,
  stLvlEl: null,
  stStatsEl: null,
  stPartsListEl: null,
  soundBtn: null,
  vipModalEl: null,
  vipRewardEl: null,

  TITLES: {
    stations: "🖥️ Gaming Setups",
    staff: "🧑‍💻 Hire Staff",
    cafe: "🏗️ Expand & Upgrades"
  },

  init() {
    this.cashEl = document.getElementById("cash-display");
    this.drawerEl = document.getElementById("shop-drawer");
    this.titleEl = document.getElementById("drawer-title");
    this.listEl = document.getElementById("shop-list");

    this.stationSheetEl = document.getElementById("station-sheet");
    this.stNameEl = document.getElementById("st-sheet-name");
    this.stLvlEl = document.getElementById("st-sheet-lvl");
    this.stStatsEl = document.getElementById("st-sheet-stats");
    this.stPartsListEl = document.getElementById("st-parts-list");

    this.soundBtn = document.getElementById("sound-btn");
    this.vipModalEl = document.getElementById("vip-modal");
    this.vipRewardEl = document.getElementById("vip-reward-amount");

    this.soundBtn.textContent = SoundFX.muted ? "🔇" : "🔊";
    this.soundBtn.addEventListener("click", () => {
      SoundFX.unlock();
      const muted = SoundFX.toggleMute();
      this.soundBtn.textContent = muted ? "🔇" : "🔊";
    });

    document.querySelectorAll(".dock-btn").forEach((btn) => {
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

    document.getElementById("vip-claim-btn").addEventListener("click", () => {
      Entities.claimOutsideVipBonus();
      this.closeVipModal();
      this.renderAll();
    });

    document.getElementById("vip-close-btn").addEventListener("click", () => {
      this.closeVipModal();
    });

    document.getElementById("reset-btn").addEventListener("click", () => {
      if (confirm("Reset your 3D Gaming Cafe progress?")) {
        this.closeStationSheet();
        this.closeDrawer();
        GameState.reset();
        Entities.reset();
        Renderer.syncUpgrades();
        Renderer.resize();
        this.renderAll();
      }
    });

    this.renderAll();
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
    const reward = GameState.getVipAdReward();
    this.vipRewardEl.textContent = `+$${GameState.formatCash(reward)}`;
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
    this.updateCash();
    if (this.activeTab && !this.drawerEl.classList.contains("hidden")) {
      this.renderShop();
    }
    if (this.activeStationId !== null && !this.stationSheetEl.classList.contains("hidden")) {
      this.renderStationSheet();
    }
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
      const partsCfg = GameState.getStationPartsConfig(cfg.id);
      return partsCfg.some((p) => {
        const lvl = GameState.getPartLevel(cfg.id, p.id);
        return lvl < p.maxLevel && cash >= GameState.getPartUpgradeCost(cfg.id, p.id);
      });
    });

    const canStaff = GAME_CONFIG.STAFF.some((cfg) => {
      const lvl = GameState.data.staff[cfg.id];
      return lvl < cfg.maxLevel && cash >= GameState.getStaffCost(cfg.id);
    });

    const canExpand =
      !GameState.data.expansions.zone2 && cash >= GameState.getExpansionCost("zone2");

    const canCafe =
      canExpand ||
      GAME_CONFIG.CAFE_UPGRADES.some((cfg) => {
        const lvl = GameState.data.cafe[cfg.id];
        return lvl < cfg.maxLevel && cash >= GameState.getCafeUpgradeCost(cfg.id);
      });

    document.getElementById("dot-stations").classList.toggle("show", canStation);
    document.getElementById("dot-staff").classList.toggle("show", canStaff);
    document.getElementById("dot-cafe").classList.toggle("show", canCafe);
  },

  refreshButtonStates() {
    document.querySelectorAll(".buy-btn[data-cost]").forEach((btn) => {
      const cost = Number(btn.dataset.cost);
      btn.disabled = GameState.data.cash < cost;
    });
  },

  buyZone2Expansion() {
    if (GameState.data.expansions.zone2) return false;
    const cost = GameState.getExpansionCost("zone2");
    if (!GameState.spendCash(cost)) {
      SoundFX.playError();
      const exp = GAME_CONFIG.EXPANSIONS.zone2;
      Entities.addFloatingText(exp.x, exp.z, `Need $${GameState.formatCash(cost)}`, "#ffd166");
      return false;
    }

    GameState.data.expansions.zone2 = true;
    GameState.save();
    SoundFX.playUnlock();
    Renderer.syncUpgrades();
    Renderer.triggerZone2Pop();
    Renderer.spawnBurst(8.6, 0, "confetti", 32);
    Entities.addFloatingText(8.6, 0, "🏗️ ZONE 2 EXPANDED!", "#ffe259");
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
          // Clean single-button card that opens THIS setup's individual Parts Upgrade menu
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
      const exp = GAME_CONFIG.EXPANSIONS.zone2;
      const expUnlocked = GameState.data.expansions.zone2;
      const expCost = GameState.getExpansionCost("zone2");
      this.appendCard(
        `🏗️ ${exp.name}`,
        exp.desc,
        expUnlocked ? "EXPANDED ✓" : `Expand $${GameState.formatCash(expCost)}`,
        expUnlocked ? null : expCost,
        "expand-btn",
        () => this.buyZone2Expansion(),
        !expUnlocked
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