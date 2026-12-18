(function () {
  if (document.getElementById("splash-intro")) return;

  const style = document.createElement("style");
  style.textContent = `
    #splash-intro {
      position: fixed;
      inset: 0;
      z-index: 9999;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 24px;
      background:
        radial-gradient(circle at 50% 35%, rgba(0, 240, 255, 0.16), transparent 55%),
        radial-gradient(circle at 50% 75%, rgba(255, 46, 151, 0.14), transparent 55%),
        linear-gradient(180deg, #0d1326 0%, #070b18 100%);
      color: #ffffff;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      transition: opacity 0.4s ease, transform 0.4s ease;
      user-select: none;
      -webkit-tap-highlight-color: transparent;
    }

    #splash-intro.splash-hide {
      opacity: 0;
      transform: scale(1.04);
      pointer-events: none;
    }

    .splash-logo-wrap {
      width: 168px;
      height: 168px;
      border-radius: 36px;
      overflow: hidden;
      border: 2px solid rgba(0, 240, 255, 0.6);
      background: #0d1326;
      box-shadow:
        0 0 30px rgba(0, 240, 255, 0.4),
        0 0 60px rgba(255, 46, 151, 0.25);
      animation: splashFloat 2.4s ease-in-out infinite;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .splash-logo-wrap img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transform: scale(1.06);
      display: block;
    }

    .splash-fallback {
      font-size: 64px;
      display: none;
    }

    .splash-title {
      margin-top: 22px;
      font-size: 26px;
      font-weight: 900;
      letter-spacing: 1px;
      text-align: center;
      background: linear-gradient(90deg, #00f0ff, #ff4fd8);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      text-shadow: 0 0 22px rgba(0, 240, 255, 0.25);
    }

    .splash-sub {
      margin-top: 4px;
      font-size: 16px;
      font-weight: 900;
      letter-spacing: 3px;
      color: #facc15;
      text-shadow: 0 0 14px rgba(250, 204, 21, 0.45);
    }

    .splash-tagline {
      margin-top: 8px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 2px;
      color: #94a3b8;
    }

    .splash-bottom {
      margin-top: 34px;
      width: min(260px, 80vw);
      min-height: 62px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
    }

    .splash-bar-bg {
      width: 100%;
      height: 10px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.1);
      overflow: hidden;
      border: 1px solid rgba(0, 240, 255, 0.35);
    }

    .splash-bar-fill {
      width: 0%;
      height: 100%;
      border-radius: 999px;
      background: linear-gradient(90deg, #00f0ff, #ff2e97, #facc15);
      box-shadow: 0 0 12px rgba(0, 240, 255, 0.7);
      transition: width 0.12s linear;
    }

    .splash-status {
      margin-top: 10px;
      font-size: 12px;
      font-weight: 700;
      color: #cbd5e1;
      letter-spacing: 0.4px;
    }

    .splash-play-btn {
      display: none;
      width: 100%;
      padding: 14px 20px;
      border: none;
      border-radius: 16px;
      background: linear-gradient(180deg, #22ff88 0%, #16a34a 100%);
      box-shadow:
        0 5px 0 #14532d,
        0 0 26px rgba(34, 255, 136, 0.45);
      color: #052e16;
      font-size: 17px;
      font-weight: 900;
      letter-spacing: 1.5px;
      cursor: pointer;
      animation: splashPulse 1.3s ease-in-out infinite;
    }

    .splash-play-btn:active {
      transform: translateY(3px);
      box-shadow: 0 2px 0 #14532d;
    }

    @keyframes splashFloat {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-7px); }
    }

    @keyframes splashPulse {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.04); }
    }
  `;
  document.head.appendChild(style);

  const overlay = document.createElement("div");
  overlay.id = "splash-intro";
  overlay.innerHTML = `
    <div class="splash-logo-wrap">
      <img src="assets/icon-only.png" alt="Gaming Cafe Tycoon 3D" id="splash-logo-img" />
      <div class="splash-fallback" id="splash-fallback">🎮</div>
    </div>
    <div class="splash-title">GAMING CAFE</div>
    <div class="splash-sub">TYCOON 3D</div>
    <div class="splash-tagline">BUILD • UPGRADE • DOMINATE</div>
    <div class="splash-bottom">
      <div class="splash-bar-bg" id="splash-bar-bg">
        <div class="splash-bar-fill" id="splash-bar-fill"></div>
      </div>
      <div class="splash-status" id="splash-status">Loading 3D Cafe...</div>
      <button class="splash-play-btn" id="splash-play-btn">▶ PLAY NOW</button>
    </div>
  `;
  document.body.appendChild(overlay);

  const logoImg = document.getElementById("splash-logo-img");
  const fallback = document.getElementById("splash-fallback");
  logoImg.addEventListener("error", () => {
    logoImg.style.display = "none";
    fallback.style.display = "block";
  });

  const barFill = document.getElementById("splash-bar-fill");
  const barBg = document.getElementById("splash-bar-bg");
  const statusEl = document.getElementById("splash-status");
  const playBtn = document.getElementById("splash-play-btn");

  const start = performance.now();
  const duration = 1800;

  function animateBar(now) {
    const progress = Math.min(100, ((now - start) / duration) * 100);
    barFill.style.width = progress + "%";

    if (progress < 45) {
      statusEl.textContent = "Loading 3D Cafe...";
    } else if (progress < 85) {
      statusEl.textContent = "Powering Up Neon Rigs...";
    } else {
      statusEl.textContent = "Ready to Play!";
    }

    if (progress < 100) {
      requestAnimationFrame(animateBar);
    } else {
      barBg.style.display = "none";
      statusEl.style.display = "none";
      playBtn.style.display = "block";
    }
  }

  requestAnimationFrame(animateBar);

  playBtn.addEventListener("click", () => {
    try {
      if (typeof SoundFX !== "undefined" && typeof SoundFX.playCheckIn === "function") {
        SoundFX.playCheckIn();
      }
    } catch {}

    overlay.classList.add("splash-hide");
    setTimeout(() => {
      if (overlay && overlay.parentNode) overlay.remove();
    }, 420);
  });
})();
