(function () {
  let lastTime = performance.now();
  let saveTimer = 0;
  let uiCashCache = -1;

  let isDragging = false;
  let lastX = 0;
  let movedDist = 0;

  function init() {
    SoundFX.init();
    GameState.load();
    const canvas = document.getElementById("game-canvas");
    Renderer.init(canvas);
    UI.init();

    canvas.addEventListener("pointerdown", (e) => {
      SoundFX.unlock();
      isDragging = true;
      lastX = e.clientX;
      movedDist = 0;
    });

    window.addEventListener("pointermove", (e) => {
      if (!isDragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      movedDist += Math.abs(dx);
      if (movedDist > 6) Renderer.rotateCamera(-dx * 0.0055);
    });

    window.addEventListener("pointerup", (e) => {
      if (!isDragging) return;
      isDragging = false;

      if (movedDist < 10) {
        const hit = Renderer.pickObject(e.clientX, e.clientY);
        if (!hit) {
          UI.closeDrawer();
          UI.closeStationSheet();
          return;
        }

        if (hit.type === "counter") {
          UI.closeDrawer();
          UI.closeStationSheet();
          Entities.checkInFrontCustomer(true);
        } else if (hit.type === "station") {
          handleStationTap(hit.id);
        } else if (hit.type === "snackbar") {
          UI.closeStationSheet();
          if (GameState.data.snackBarLevel === 0) {
            UI.buySnackBar();
          } else {
            UI.openDrawer("cafe");
          }
        } else if (hit.type === "expand") {
          UI.closeDrawer();
          UI.closeStationSheet();
          UI.buyZone2Expansion();
        } else if (hit.type === "vip") {
          UI.closeDrawer();
          UI.closeStationSheet();
          UI.openVipModal();
        }
      }
    });

    window.addEventListener("pointercancel", () => {
      isDragging = false;
    });

    canvas.addEventListener(
      "wheel",
      (e) => Renderer.zoomCamera(e.deltaY * 0.0007),
      { passive: true }
    );

    // Strict No Offline Earning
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
    if (!GameState.isStationZoneUnlocked(stationId)) return;
    const cfg = GAME_CONFIG.STATIONS[stationId];
    const st = GameState.data.stations[stationId];

    if (!st.unlocked) {
      const unlockCost = GameState.getStationUnlockCost(stationId);
      if (GameState.spendCash(unlockCost)) {
        st.unlocked = true;
        SoundFX.playUnlock();
        Renderer.syncUpgrades();
        Renderer.triggerPop(stationId);
        Renderer.spawnBurst(cfg.x, cfg.z, "confetti", 18);
        Entities.addFloatingText(cfg.x, cfg.z, "UNLOCKED!", "#22ff88");
        UI.renderAll();
      } else {
        SoundFX.playError();
        Entities.addFloatingText(cfg.x, cfg.z, `Need $${GameState.formatCash(unlockCost)}`, "#ffd166");
      }
      return;
    }

    if (st.needsClean) {
      Entities.cleanStation(stationId);
    } else {
      UI.openStationSheet(stationId);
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
    UI.updateLiveWidgets();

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