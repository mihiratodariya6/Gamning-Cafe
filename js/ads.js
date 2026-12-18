const AdsManager = {
  // Pehla true rakhine APK ma Test Ads confirm karo; Play Store approve thay pachhi false karjo
  CONFIG: {
    testingMode: true,
    bannerId: "ca-app-pub-9566636476372749/5091357061",
    interstitialId: "ca-app-pub-9566636476372749/8993099743",
    rewardedId: "ca-app-pub-9566636476372749/4943183251",
    interstitialCooldownMs: 180000 // Max 1 interstitial every 3 minutes
  },

  isNative: false,
  adMob: null,
  isShowing: false,
  rewardedReady: false,
  lastInterstitialAt: 0,
  statusTimeout: null,

  simModalEl: null,
  simTitleEl: null,
  simTimerEl: null,
  simBarEl: null,

  showStatus(msg, durationMs = 3500) {
    const toast = document.getElementById("hint-toast");
    if (!toast) return;
    toast.textContent = msg;
    if (this.statusTimeout) clearTimeout(this.statusTimeout);
    this.statusTimeout = setTimeout(() => {
      toast.textContent = "Slide to pan • Pinch to zoom • Watch AD for 2X Cash!";
    }, durationMs);
  },

  async init() {
    this.simModalEl = document.getElementById("ad-sim-modal");
    this.simTitleEl = document.getElementById("ad-sim-title");
    this.simTimerEl = document.getElementById("ad-sim-timer");
    this.simBarEl = document.getElementById("ad-sim-bar");

    const cap = window.Capacitor;
    if (cap && typeof cap.isNativePlatform === "function" && cap.isNativePlatform()) {
      this.isNative = true;
      this.adMob = cap.Plugins && cap.Plugins.AdMob ? cap.Plugins.AdMob : null;

      if (!this.adMob) {
        this.showStatus("⚠️ AdMob plugin APK ma load nathi thayu", 5000);
        return;
      }

      try {
        await this.adMob.initialize({
          initializeForTesting: this.CONFIG.testingMode
        });
        this.showBanner();
        this.preloadRewarded();
        this.preloadInterstitial();
      } catch (err) {
        console.warn("AdMob init failed:", err);
        this.showStatus("⚠️ AdMob init error: " + (err.message || err), 5000);
      }
    }
  },

  async showBanner() {
    if (!this.isNative || !this.adMob) return;
    try {
      await this.adMob.showBanner({
        adId: this.CONFIG.bannerId,
        adSize: "ADAPTIVE_BANNER",
        position: "BOTTOM_CENTER",
        margin: 0,
        isTesting: this.CONFIG.testingMode
      });
      document.body.classList.add("has-banner");
    } catch (err) {
      console.warn("Banner failed:", err);
    }
  },

  async preloadRewarded() {
    if (!this.isNative || !this.adMob) return;
    try {
      await this.adMob.prepareRewardVideoAd({
        adId: this.CONFIG.rewardedId,
        isTesting: this.CONFIG.testingMode
      });
      this.rewardedReady = true;
    } catch (err) {
      this.rewardedReady = false;
      console.warn("Rewarded preload failed:", err);
    }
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

  // Rewarded Ad: Real/Test AdMob on Android APK, 3-second Test Preview in Browser
  async showRewarded(rewardLabel, onReward) {
    if (this.isShowing) return;
    this.isShowing = true;

    if (this.isNative) {
      if (!this.adMob) {
        this.isShowing = false;
        this.showStatus("⚠️ AdMob plugin missing in APK", 4000);
        return;
      }

      try {
        if (!this.rewardedReady) {
          this.showStatus("⏳ Ad load thay chhe...", 6000);
          await this.adMob.prepareRewardVideoAd({
            adId: this.CONFIG.rewardedId,
            isTesting: this.CONFIG.testingMode
          });
        }

        this.rewardedReady = false;
        const res = await this.adMob.showRewardVideoAd();
        this.isShowing = false;

        if (res && typeof onReward === "function") {
          onReward();
        }
        this.preloadRewarded();
      } catch (err) {
        this.isShowing = false;
        this.rewardedReady = false;
        if (typeof SoundFX !== "undefined") SoundFX.playError();
        const reason = err && err.message ? err.message : "No fill / Try again";
        this.showStatus("⚠️ Ad na mali: " + reason, 4500);
        this.preloadRewarded();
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
