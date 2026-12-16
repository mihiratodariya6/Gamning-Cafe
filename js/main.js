(function () {
  let lastTime = performance.now();
  let saveTimer = 0;
  let uiCashCache = -1;

  function init() {
    GameState.load();
    const canvas = document.getElementById("game-canvas");
    Renderer.init(canvas);
    UI.init();

    // Pointer (Mouse + Touch) handler
    canvas.addEventListener("pointerdown", (e) => {
      const rect = canvas.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * GAME_CONFIG.WIDTH;
      const y = ((e.clientY - rect.top) / rect.height) * GAME_CONFIG.HEIGHT;
      handleCanvasTap(x, y);
    });

    // Strictly pause when phone/tab is hidden (no background or offline earnings)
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

  function handleCanvasTap(x, y) {
    // 1. Check Billing Counter or Front Queue tap
    const c = GAME_CONFIG.COUNTER;
    const hitCounter =
      x >= c.x - c.w / 2 - 15 &&
      x <= c.x + c.w / 2 + 85 &&
      y >= c.y - c.h / 2 - 20 &&
      y <= c.y + c.h / 2 + 40;

    if (hitCounter) {
      Entities.checkInFrontCustomer(true);
      return;
    }

    // 2. Check Gaming Stations tap
    for (const cfg of GAME_CONFIG.STATIONS) {
      const hitStation =
        x >= cfg.x - 52 &&
        x <= cfg.x + 52 &&
        y >= cfg.y - 36 &&
        y <= cfg.y + 36;

      if (hitStation) {
        const st = GameState.data.stations[cfg.id];
        if (!st.unlocked) {
          Entities.addFloatingText(cfg.x, cfg.y - 10, "Unlock in Setups!", "#ffcc33");
        } else if (st.needsClean) {
          Entities.cleanStation(cfg.id);
        } else if (Entities.occupiedStations[cfg.id]) {
          Entities.boostStation(cfg.id);
        }
        return;
      }
    }
  }

  function loop(now) {
    // Pause simulation completely if tab/app is hidden
    if (document.hidden) {
      lastTime = now;
      requestAnimationFrame(loop);
      return;
    }

    // Clamp dt so waking phone never creates offline jump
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