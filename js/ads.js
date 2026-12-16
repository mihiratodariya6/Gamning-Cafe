const AdsManager = {
  // Google Official Test IDs (Testing vakhte account safe rakhva — Play Store launch pehla real IDs mukjo)
  CONFIG: {
    testingMode: true,
    bannerId: "ca-app-pub-3940256099942544/6300978111",
    interstitialId: "ca-app-pub-3940256099942544/1033173712",
    rewardedId: "ca-app-pub-3940256099942544/5224354917",
    interstitialCooldownMs: 180000 // Max 1 interstitial every 3 minutes
  },

  isNative: false,
  adMob: null,
  isShowing: false,
  lastInterstitialAt: 0,

  simModalEl: null,
  simTitleEl: null,
  simTimerEl: null,
  simBarEl: null,

  async init() {
    this.simModalEl = document.getElementById("ad-sim-modal");
    this.simTitleEl = document.getElementById("ad-sim-title");
    this.simTimerEl = document.getElementById("ad-sim-timer");
    this.simBarEl = document.getElementById("ad-sim-bar");

    if (
      window.Capacitor &&
      typeof window.Capacitor.isNativePlatform === "function" &&
      window.Capacitor.isNativePlatform() &&
      window.Capacitor.Plugins &&
      window.Capacitor.Plugins.AdMob
    ) {
      this.isNative = true;
      this.adMob = window.Capacitor.Plugins.AdMob;
      try {
        await this.adMob.initialize({
          initializeForTesting: this.CONFIG.testingMode
        });
        this.showBanner();
        this.preloadInterstitial();
      } catch (err) {
        console.warn("AdMob init failed:", err);
      }
    }
  },

  async showBanner() {
    if (!this.isNative || !this.adMob) return;
    try {
      await this.adMob.showBanner({
        document.body.classList.add("has-banner");
        adId: this.CONFIG.bannerId,
        adSize: "ADAPTIVE_BANNER",
        position: "BOTTOM_CENTER",
        margin: 0,
        isTesting: this.CONFIG.testingMode
      });
    } catch {}
  },

  async preloadInterstitial() {
    if (!this.isNative || !this.adMob) return;
    try {
      await this.adMob.prepareInterstitial({
        adId: this.CONFIG.interstitialId,
        isTesting: this.CONFIG.testingMode
      });
    } catch {}
  },

  // Gentle Interstitial Ad (only when switching Cafes, max once per 3 mins)
  async showInterstitialIfReady() {
    const now = Date.now();
    if (now - this.lastInterstitialAt < this.CONFIG.interstitialCooldownMs) return;
    this.lastInterstitialAt = now;

    if (!this.isNative || !this.adMob) return;
    try {
      await this.adMob.showInterstitial();
      this.preloadInterstitial();
    } catch {
      this.preloadInterstitial();
    }
  },

  // Rewarded Ad: Real AdMob on Android APK, 3-second Test Preview in Browser
  async showRewarded(rewardLabel, onReward) {
    if (this.isShowing) return;
    this.isShowing = true;

    if (this.isNative && this.adMob) {
      try {
        await this.adMob.prepareRewardVideoAd({
          adId: this.CONFIG.rewardedId,
          isTesting: this.CONFIG.testingMode
        });
        const res = await this.adMob.showRewardVideoAd();
        this.isShowing = false;
        if (res && typeof onReward === "function") {
          onReward();
        }
      } catch (err) {
        this.isShowing = false;
        SoundFX.playError();
        Entities.addFloatingText(0.5, 0, "Ad not ready, try again!", "#ffd166");
      }
      return;
    }

    // Browser Test Mode Simulator (3 seconds)
    this.runBrowserAdSim(rewardLabel, () => {
      this.isShowing = false;
      if (typeof onReward === "function") onReward();
    });
  },

  runBrowserAdSim(label, onDone) {
    if (!this.simModalEl) {
      onDone();
      return;
    }

    this.simTitleEl.textContent = label || "Rewarded Ad Preview";
    this.simModalEl.classList.remove("hidden");

    const totalMs = 3000;
    const start = performance.now();

    const tick = (now) => {
      const elapsed = now - start;
      const pct = Math.min(100, (elapsed / totalMs) * 100);
      const rem = Math.max(1, Math.ceil((totalMs - elapsed) / 1000));

      this.simBarEl.style.width = `${pct}%`;
      this.simTimerEl.textContent = `Reward in ${rem}s...`;

      if (elapsed < totalMs) {
        requestAnimationFrame(tick);
      } else {
        this.simModalEl.classList.add("hidden");
        onDone();
      }
    };

    requestAnimationFrame(tick);
  }
};