const UI = {
  activeTab: null,
  cashEl: null,
  drawerEl: null,
  titleEl: null,
  listEl: null,
  soundBtn: null,

  TITLES: {
    stations: "🖥️ Gaming Setups",
    staff: "🧑‍💻 Hire Staff",
    cafe: "⚡ Cafe Upgrades"
  },

  init() {
    this.cashEl = document.getElementById("cash-display");
    this.drawerEl = document.getElementById("shop-drawer");
    this.titleEl = document.getElementById("drawer-title");
    this.listEl = document.getElementById("shop-list");
    this.soundBtn = document.getElementById("sound-btn");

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
        if (this.activeTab === tab && !this.drawerEl.classList.contains("hidden")) {
          this.closeDrawer();
        } else {
          this.openDrawer(tab);
        }
      });
    });

    document.getElementById("close-drawer").addEventListener("click", () => this.closeDrawer());

    document.getElementById("reset-btn").addEventListener("click", () => {
      if (confirm("Reset your 3D Gaming Cafe progress?")) {
        GameState.reset();
        Entities.reset();
        Renderer.syncUpgrades();
        this.renderAll();
      }
    });

    this.renderAll();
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
    if (this.activeTab) this.renderShop();
  },

  updateCash() {
    this.cashEl.textContent = GameState.formatCash(GameState.data.cash);
    this.refreshButtonStates();
    this.updateRedDots();
  },

  updateRedDots() {
    const cash = GameState.data.cash;

    const canStation = GAME_CONFIG.STATIONS.some((cfg) => {
      const st = GameState.data.stations[cfg.id];
      return cash >= (st.unlocked ? GameState.getStationUpgradeCost(cfg.id) : cfg.unlockCost);
    });

    const canStaff = GAME_CONFIG.STAFF.some((cfg) => {
      const lvl = GameState.data.staff[cfg.id];
      return lvl < cfg.maxLevel && cash >= GameState.getStaffCost(cfg.id);
    });

    const canCafe = GAME_CONFIG.CAFE_UPGRADES.some((cfg) => {
      const lvl = GameState.data.cafe[cfg.id];
      return lvl < cfg.maxLevel && cash >= GameState.getCafeUpgradeCost(cfg.id);
    });

    document.getElementById("dot-stations").classList.toggle("show", canStation);
    document.getElementById("dot-staff").classList.toggle("show", canStaff);
    document.getElementById("dot-cafe").classList.toggle("show", canCafe);
  },

  refreshButtonStates() {
    const buttons = this.listEl.querySelectorAll(".buy-btn[data-cost]");
    buttons.forEach((btn) => {
      const cost = Number(btn.dataset.cost);
      btn.disabled = GameState.data.cash < cost;
    });
  },

  renderShop() {
    this.listEl.innerHTML = "";

    if (this.activeTab === "stations") {
      GAME_CONFIG.STATIONS.forEach((cfg) => {
        const st = GameState.data.stations[cfg.id];
        if (!st.unlocked) {
          this.appendCard(
            cfg.name,
            `Earns $${GameState.formatCash(cfg.baseIncome)}/session`,
            `Unlock $${GameState.formatCash(cfg.unlockCost)}`,
            cfg.unlockCost,
            true,
            () => {
              if (GameState.spendCash(cfg.unlockCost)) {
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
          const upgCost = GameState.getStationUpgradeCost(cfg.id);
          const income = GameState.getStationIncome(cfg.id);
          this.appendCard(
            `${cfg.name} (Lv.${st.level})`,
            `Earns $${GameState.formatCash(income)}/session`,
            `Up $${GameState.formatCash(upgCost)}`,
            upgCost,
            false,
            () => {
              if (GameState.spendCash(upgCost)) {
                st.level += 1;
                SoundFX.playUnlock();
                Renderer.triggerPop(cfg.id);
                Renderer.spawnBurst(cfg.x, cfg.z, "confetti", 12);
                Entities.addFloatingText(cfg.x, cfg.z, `LEVEL ${st.level}!`, "#38bdf8");
                this.renderAll();
              }
            }
          );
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
          lvl === 0,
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
      GAME_CONFIG.CAFE_UPGRADES.forEach((cfg) => {
        const lvl = GameState.data.cafe[cfg.id];
        const isMax = lvl >= cfg.maxLevel;
        const cost = GameState.getCafeUpgradeCost(cfg.id);
        this.appendCard(
          `${cfg.name} (Lv.${lvl}/${cfg.maxLevel})`,
          cfg.desc,
          isMax ? "MAXED" : `Up $${GameState.formatCash(cost)}`,
          isMax ? null : cost,
          false,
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

  appendCard(title, sub, btnText, cost, isUnlock, onClick) {
    const card = document.createElement("div");
    card.className = "shop-card";

    const info = document.createElement("div");
    info.className = "card-info";
    info.innerHTML = `<div class="card-title">${title}</div><div class="card-sub">${sub}</div>`;

    const btn = document.createElement("button");
    btn.className = "buy-btn" + (isUnlock ? " unlock-btn" : "");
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