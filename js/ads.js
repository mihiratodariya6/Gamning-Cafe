const AdsManager = {
  // Play Store release mate false; local testing vakhte true rakhvu
  CONFIG: {
    testingMode: false,
    bannerId: "ca-app-pub-9566636476372749/5091357061",
    interstitialId: "ca-app-pub-9566636476372749/8993099743",
    rewardedId: "ca-app-pub-9566636476372749/4943183251",
    interstitialCooldownMs: 180000,
    retryCooldownMs: 30000
  },

  isNative: false,
  adMob: null,
  isShowing: false,
  rewardedReady: false,
  isPreloadingRewarded: false,
  rewardedCooldownUntil: 0,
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
      if (!this.adMob) return;

      try {
        await this.adMob.initialize({
          initializeForTesting: this.CONFIG.testingMode
        });
        this.showBanner();
        this.preloadRewarded();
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
    if (!this.isNative || !this.adMob || this.isPreloadingRewarded || this.rewardedReady) return;
    if (Date.now() < this.rewardedCooldownUntil) return;

    this.isPreloadingRewarded = true;
    try {
      await this.adMob.prepareRewardVideoAd({
        adId: this.CONFIG.rewardedId,
        isTesting: this.CONFIG.testingMode
      });
      this.rewardedReady = true;
    } catch (err) {
      this.rewardedReady = false;
      this.rewardedCooldownUntil = Date.now() + this.CONFIG.retryCooldownMs;
      console.warn("Rewarded preload failed:", err);
    } finally {
      this.isPreloadingRewarded = false;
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

  async showInterstitialIfReady() {
    const now = Date.now();
    if (now - this.lastInterstitialAt < this.CONFIG.interstitialCooldownMs) return;
    this.lastInterstitialAt = now;

    if (!this.isNative || !this.adMob) return;
    try {
      await this.adMob.showInterstitial();
      this.preloadInterstitial();
    } catch {
      // Do not spam immediate retry on failure
    }
  },

  async showRewarded(rewardLabel, onReward) {
    if (this.isShowing) return;

    if (this.isNative) {
      if (!this.adMob) {
        this.showStatus("⏳ Ads unavailable right now.", 3000);
        return;
      }

      const now = Date.now();
      if (!this.rewardedReady && now < this.rewardedCooldownUntil) {
        const waitSec = Math.ceil((this.rewardedCooldownUntil - now) / 1000);
        if (typeof SoundFX !== "undefined") SoundFX.playError();
        this.showStatus(`⏳ No ad ready yet. Try again in ${waitSec}s`, 3000);
        return;
      }

      this.isShowing = true;
      try {
        if (!this.rewardedReady) {
          this.showStatus("⏳ Loading ad...", 5000);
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
        setTimeout(() => this.preloadRewarded(), 2000);
      } catch (err) {
        this.isShowing = false;
        this.rewardedReady = false;
        this.rewardedCooldownUntil = Date.now() + this.CONFIG.retryCooldownMs;
        if (typeof SoundFX !== "undefined") SoundFX.playError();
        this.showStatus("⏳ No ad available right now. Try again shortly!", 3500);
      }
      return;
    }

    // Browser Test Mode Simulator (3 seconds)
    this.isShowing = true;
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
