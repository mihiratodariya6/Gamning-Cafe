const Renderer = {
  canvas: null,
  ctx: null,
  time: 0,

  init(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.resize();
  },

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = GAME_CONFIG.WIDTH * dpr;
    this.canvas.height = GAME_CONFIG.HEIGHT * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  },

  draw(dt) {
    this.time += dt;
    const ctx = this.ctx;
    const W = GAME_CONFIG.WIDTH;
    const H = GAME_CONFIG.HEIGHT;

    // 1. Dark floor + subtle grid
    ctx.fillStyle = "#0b0f1d";
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = "#141b31";
    ctx.lineWidth = 1;
    for (let x = 0; x <= W; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y <= H; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Center neon carpet aisle
    ctx.fillStyle = "rgba(0, 240, 255, 0.04)";
    ctx.fillRect(166, 65, 68, 330);
    ctx.strokeStyle = "rgba(0, 240, 255, 0.14)";
    ctx.strokeRect(166, 65, 68, 330);

    // 2. Top Wall & Neon Sign
    this.drawTopWall(ctx, W);

    // 3. Entrance Mat
    ctx.fillStyle = "rgba(34, 255, 136, 0.14)";
    ctx.fillRect(305, 488, 70, 28);
    ctx.fillStyle = "#22ff88";
    ctx.font = "bold 10px system-ui";
    ctx.textAlign = "center";
    ctx.fillText("ENTRANCE", 340, 506);

    // 4. Gaming Stations
    GAME_CONFIG.STATIONS.forEach((cfg) => {
      const st = GameState.data.stations[cfg.id];
      this.drawStation(ctx, cfg, st);
    });

    // 5. Billing Counter & Cashier
    this.drawCounter(ctx);

    // 6. Technician (if hired)
    if (GameState.data.staff.technician > 0) {
      this.drawCharacter(ctx, Entities.technician.x, Entities.technician.y, "#00f0ff", "TECH");
    }

    // 7. Customers
    Entities.customers.forEach((c) => {
      this.drawCharacter(ctx, c.x, c.y, c.color, c.state === "waiting_counter" && c.queueIndex === 0 ? "!" : "");
    });

    // 8. Floating Texts
    Entities.floatingTexts.forEach((ft) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
      ctx.font = "800 13px system-ui";
      ctx.textAlign = "center";
      ctx.fillStyle = ft.color;
      ctx.shadowColor = ft.color;
      ctx.shadowBlur = 8;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    });
  },

  drawTopWall(ctx, W) {
    ctx.fillStyle = "#13192e";
    ctx.fillRect(0, 0, W, 56);
    ctx.strokeStyle = "#27335c";
    ctx.beginPath();
    ctx.moveTo(0, 56);
    ctx.lineTo(W, 56);
    ctx.stroke();

    // Main Neon Sign
    ctx.save();
    ctx.font = "900 15px system-ui";
    ctx.textAlign = "center";
    ctx.fillStyle = "#00f0ff";
    ctx.shadowColor = "#00f0ff";
    ctx.shadowBlur = 12;
    ctx.fillText("NEON GAMING CAFE", W / 2, 34);
    ctx.restore();

    // Wi-Fi & AC status badges
    ctx.font = "700 10px system-ui";
    ctx.textAlign = "left";
    ctx.fillStyle = GameState.data.cafe.wifi > 0 ? "#22ff88" : "#51608a";
    ctx.fillText(`WIFI L${GameState.data.cafe.wifi}`, 14, 33);

    ctx.textAlign = "right";
    ctx.fillStyle = GameState.data.cafe.ac > 0 ? "#38bdf8" : "#51608a";
    ctx.fillText(`AC L${GameState.data.cafe.ac}`, W - 14, 33);
  },

  drawStation(ctx, cfg, st) {
    const x = cfg.x;
    const y = cfg.y;
    const w = 92;
    const h = 58;

    ctx.save();

    if (!st.unlocked) {
      // Locked blueprint slot
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = "#2b375f";
      ctx.fillStyle = "rgba(18, 24, 44, 0.65)";
      ctx.fillRect(x - w / 2, y - h / 2, w, h);
      ctx.strokeRect(x - w / 2, y - h / 2, w, h);
      ctx.setLineDash([]);

      ctx.fillStyle = "#6e7da8";
      ctx.font = "700 10px system-ui";
      ctx.textAlign = "center";
      ctx.fillText(cfg.name, x, y - 4);
      ctx.fillStyle = "#22ff88";
      ctx.font = "800 11px system-ui";
      ctx.fillText(`Unlock ${GameState.formatCash(cfg.unlockCost)}`, x, y + 12);
      ctx.restore();
      return;
    }

    const isOccupied = Boolean(Entities.occupiedStations[cfg.id]);
    const glowColor = st.needsClean
      ? "#ff4444"
      : cfg.type === "rgb"
      ? `hsl(${(this.time * 90 + cfg.id * 60) % 360}, 95%, 62%)`
      : cfg.color;

    // Desk base
    ctx.fillStyle = "#171f38";
    ctx.strokeStyle = glowColor;
    ctx.lineWidth = st.needsClean ? 2.5 : 1.8;
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = isOccupied || st.needsClean ? 12 : 4;
    ctx.beginPath();
    ctx.roundRect(x - w / 2, y - h / 2, w, h, 10);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Monitor / Setup visual
    const monitorX = x < 200 ? x - 26 : x + 14;
    ctx.fillStyle = isOccupied ? glowColor : "#253154";
    ctx.fillRect(monitorX, y - 16, 12, 32);

    // Label & Level
    ctx.fillStyle = "#dbe6ff";
    ctx.font = "700 10px system-ui";
    ctx.textAlign = "center";
    ctx.fillText(`${cfg.name} • L${st.level}`, x, y - h / 2 - 6);

    // Needs Clean warning
    if (st.needsClean) {
      const pulse = 0.7 + Math.sin(this.time * 8) * 0.3;
      ctx.globalAlpha = pulse;
      ctx.fillStyle = "#ff4444";
      ctx.font = "800 11px system-ui";
      ctx.fillText("TAP TO COOL!", x, y + 4);
      ctx.restore();
      return;
    }

    // Playing Progress Bar
    if (isOccupied) {
      const cust = Entities.customers.find((c) => c.id === Entities.occupiedStations[cfg.id]);
      if (cust && cust.state === "playing") {
        const pct = Math.min(1, cust.playProgress / cust.playDuration);
        ctx.fillStyle = "#090d1a";
        ctx.fillRect(x - 32, y + h / 2 + 4, 64, 6);
        ctx.fillStyle = "#22ff88";
        ctx.fillRect(x - 32, y + h / 2 + 4, 64 * pct, 6);
      }
    }

    ctx.restore();
  },

  drawCounter(ctx) {
    const c = GAME_CONFIG.COUNTER;
    const frontWaiting = Entities.customers.some(
      (cust) => cust.state === "waiting_counter" && cust.queueIndex === 0
    );

    ctx.save();
    ctx.fillStyle = "#1b2442";
    ctx.strokeStyle = frontWaiting ? "#22ff88" : "#00f0ff";
    ctx.lineWidth = frontWaiting ? 2.5 : 1.5;
    ctx.shadowColor = frontWaiting ? "#22ff88" : "#00f0ff";
    ctx.shadowBlur = frontWaiting ? 14 : 6;
    ctx.beginPath();
    ctx.roundRect(c.x - c.w / 2, c.y - c.h / 2, c.w, c.h, 10);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    ctx.fillStyle = "#ffffff";
    ctx.font = "800 11px system-ui";
    ctx.textAlign = "center";
    ctx.fillText(frontWaiting ? "TAP TO CHECK IN" : "BILLING COUNTER", c.x, c.y + 4);

    // Draw Auto Cashier behind counter if hired
    if (GameState.data.staff.cashier > 0) {
      this.drawCharacter(ctx, GAME_CONFIG.CASHIER_POS.x, GAME_CONFIG.CASHIER_POS.y, "#22ff88", "STAFF");
    }

    ctx.restore();
  },

  drawCharacter(ctx, x, y, color, badge) {
    ctx.save();
    // Shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
    ctx.beginPath();
    ctx.ellipse(x, y + 10, 11, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Body
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, 10, 0, Math.PI * 2);
    ctx.fill();

    // Head
    ctx.fillStyle = "#ffe0bd";
    ctx.beginPath();
    ctx.arc(x, y - 3, 6.5, 0, Math.PI * 2);
    ctx.fill();

    // Headset / top accent
    ctx.strokeStyle = "#111827";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y - 4, 6.5, Math.PI, Math.PI * 2);
    ctx.stroke();

    if (badge) {
      ctx.fillStyle = badge === "!" ? "#ffcc33" : "#ffffff";
      ctx.font = "800 10px system-ui";
      ctx.textAlign = "center";
      ctx.fillText(badge, x, y - 16);
    }
    ctx.restore();
  }
};