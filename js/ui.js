const UI = {
  activeTab: "stations",
  cashEl: null,
  listEl: null,

  init() {
    this.cashEl = document.getElementById("cash-display");
    this.listEl = document.getElementById("shop-list");

    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.activeTab = btn.dataset.tab;
        document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        this.renderShop();
      });
    });

    document.getElementById("reset-btn").addEventListener("click", () => {
      if (confirm("Reset your Gaming Cafe progress?")) {
        GameState.reset();
        Entities.reset();
        this.renderAll();
      }
    });

    this.renderAll();
  },

  renderAll() {
    this.updateCash();
    this.renderShop();
  },

  updateCash() {
    this.cashEl.textContent = GameState.formatCash(GameState.data.cash);
    this.refreshButtonStates();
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
            `Earns ${GameState.formatCash(cfg.baseIncome)}/session`,
            `Unlock ${GameState.formatCash(cfg.unlockCost)}`,
            cfg.unlockCost,
            true,
            () => {
              if (GameState.spendCash(cfg.unlockCost)) {
                st.unlocked = true;
                Entities.addFloatingText(cfg.x, cfg.y - 20, "UNLOCKED!", "#22ff88");
                this.renderAll();
              }
            }
          );
        } else {
          const upgCost = GameState.getStationUpgradeCost(cfg.id);
          const income = GameState.getStationIncome(cfg.id);
          this.appendCard(
            `${cfg.name} (Lv.${st.level})`,
            `Current: ${GameState.formatCash(income)}/session`,
            `Up ${GameState.formatCash(upgCost)}`,
            upgCost,
            false,
            () => {
              if (GameState.spendCash(upgCost)) {
                st.level += 1;
                Entities.addFloatingText(cfg.x, cfg.y - 20, `LV ${st.level}!`, "#00f0ff");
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
          isMax ? "MAXED" : `${lvl === 0 ? "Hire" : "Up"} ${GameState.formatCash(cost)}`,
          isMax ? null : cost,
          lvl === 0,
          () => {
            if (!isMax && GameState.spendCash(cost)) {
              GameState.data.staff[cfg.id] += 1;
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
          isMax ? "MAXED" : `Up ${GameState.formatCash(cost)}`,
          isMax ? null : cost,
          false,
          () => {
            if (!isMax && GameState.spendCash(cost)) {
              GameState.data.cafe[cfg.id] += 1;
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