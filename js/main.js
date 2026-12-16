(function () {
  let lastTime = performance.now();
  let saveTimer = 0;
  let uiCashCache = -1;

  // Multi-touch gesture tracking (Mobile Slide + Pinch-to-Zoom + Desktop Mouse)
  const pointers = new Map();
  let movedDist = 0;
  let wasPinching = false;
  let lastPinchDist = 0;
  let lastMidX = 0;
  let lastMidY = 0;

  function getPinchMetrics() {
    const pts = Array.from(pointers.values());
    const dx = pts[1].x - pts[0].x;
    const dy = pts[1].y - pts[0].y;
    return {
      dist: Math.hypot(dx, dy),
      mx: (pts[0].x + pts[1].x) / 2,
      my: (pts[0].y + pts[1].y) / 2
    };
  }

  function init() {
    SoundFX.init();
    GameState.load();
    const canvas = document.getElementById("game-canvas");
    Renderer.init(canvas);
    UI.init();

    canvas.addEventListener("pointerdown", (e) => {
      SoundFX.unlock();
      if (canvas.setPointerCapture) {
        try {
          canvas.setPointerCapture(e.pointerId);
        } catch {}
      }
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (pointers.size === 1) {
        movedDist = 0;
        wasPinching = false;
      } else if (pointers.size === 2) {
        wasPinching = true;
        const m = getPinchMetrics();
        lastPinchDist = m.dist;
        lastMidX = m.mx;
        lastMidY = m.my;
      }
    });

    canvas.addEventListener("pointermove", (e) => {
      if (!pointers.has(e.pointerId)) return;
      const prev = pointers.get(e.pointerId);
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (pointers.size === 1 && !wasPinching) {
        movedDist += Math.hypot(dx, dy);
        if (movedDist > 5) {
          Renderer.panCamera(dx, dy);
        }
      } else if (pointers.size === 2) {
        const m = getPinchMetrics();
        if (lastPinchDist > 10 && m.dist > 10) {
          Renderer.zoomByRatio(lastPinchDist / m.dist);
        }
        Renderer.panCamera(m.mx - lastMidX, m.my - lastMidY);
        lastPinchDist = m.dist;
        lastMidX = m.mx;
        lastMidY = m.my;
      }
    });

    function onPointerEnd(e) {
      if (!pointers.has(e.pointerId)) return;
      const wasSingleTap = pointers.size === 1 && !wasPinching && movedDist < 12;
      pointers.delete(e.pointerId);

      if (pointers.size === 0) {
        wasPinching = false;
      }

      if (wasSingleTap) {
        handleCanvasTap(e.clientX, e.clientY);
      }
    }

    canvas.addEventListener("pointerup", onPointerEnd);
    canvas.addEventListener("pointercancel", onPointerEnd);

    // Desktop Mouse Wheel Zoom
    canvas.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        Renderer.zoomCamera(e.deltaY * 0.0008);
      },
      { passive: false }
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

  function handleCanvasTap(clientX, clientY) {
    const hit = Renderer.pickObject(clientX, clientY);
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
      UI.buyExpansion(hit.id);
    } else if (hit.type === "vip") {
      UI.closeDrawer();
      UI.closeStationSheet();
      UI.openVipModal();
    }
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