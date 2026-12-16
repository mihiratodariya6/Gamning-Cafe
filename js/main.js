(function () {
  let lastTime = performance.now();
  let saveTimer = 0;
  let uiCashCache = -1;

  function init() {
    GameState.load();
    const canvas = document.getElementById("game-canvas");
    Renderer.init(canvas);
    UI.init();

    // Direct 3D Tap Raycasting
    canvas.addEventListener("pointerdown", (e) => {
      // Close shop drawer if open when tapping the 3D cafe
      if (!UI.drawerEl.classList.contains("hidden")) {
        UI.closeDrawer();
      }

      const hit = Renderer.pickObject(e.clientX, e.clientY);
      if (!hit) return;

      if (hit.type === "counter") {
        Entities.checkInFrontCustomer(true);
      } else if (hit.type === "station") {
        handleStationTap(hit.id);
      }
    });

    // Strict No Offline Earning: pause simulation when hidden/locked
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        GameState.save();
      } else {
        lastTime = performance.now();
      }
    });

    window.addEventListener("beforeunload", () => GameState.save());
    requestAnimationFrame(loop);
  }

  function handleStationTap(stationId) {
    const cfg = GAME_CONFIG.STATIONS[stationId];
    const st = GameState.data.stations[stationId];

    if (!st.unlocked) {
      // Direct tap-to-unlock right inside the 3D room!
      if (GameState.spendCash(cfg.unlockCost)) {
        st.unlocked = true;
        Renderer.syncUpgrades();
        Renderer.triggerPop(stationId);
        Entities.addFloatingText(cfg.x, cfg.z, "UNLOCKED!", "#22ff88");
        UI.renderAll();
      } else {
        Entities.addFloatingText(cfg.x, cfg.z, `Need $${GameState.formatCash(cfg.unlockCost)}`, "#ffd166");
      }
      return;
    }

    if (st.needsClean) {
      Entities.cleanStation(stationId);
    } else if (Entities.occupiedStations[stationId]) {
      Entities.boostStation(stationId);
    }
  }

  function loop(now) {
    if (document.hidden) {
      lastTime = now;
      requestAnimationFrame(loop);
      return;
    }

    const dt = Math.min((now - lastTime) / 1000, 0.1);
    lastTime = now;

    Entities.update(dt);
    Renderer.draw(dt);

    if (uiCashCache !== GameState.data.cash) {
      uiCashCache = GameState.data.cash;
      UI.updateCash();
    }

    saveTimer += dt;
    if (saveTimer >= 5) {
      saveTimer = 0;
      GameState.save();
    }

    requestAnimationFrame(loop);
  }

  window.addEventListener("DOMContentLoaded", init);
})();