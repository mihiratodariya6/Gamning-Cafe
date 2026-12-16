const SoundFX = {
  ctx: null,
  muted: false,

  init() {
    const saved = localStorage.getItem("cafe_sfx_muted");
    this.muted = saved === "1";
  },

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  },

  toggleMute() {
    this.muted = !this.muted;
    localStorage.setItem("cafe_sfx_muted", this.muted ? "1" : "0");
    if (!this.muted) this.playCheckIn();
    return this.muted;
  },

  tone(freq, duration, type = "sine", volume = 0.12, delay = 0, slideTo = null) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  },

  playCheckIn() {
    this.tone(520, 0.08, "triangle", 0.12, 0);
    this.tone(780, 0.1, "triangle", 0.12, 0.06);
  },

  playCoin() {
    this.tone(988, 0.09, "sine", 0.13, 0);
    this.tone(1319, 0.18, "sine", 0.13, 0.07);
  },

  playVipCoin() {
    this.tone(880, 0.09, "triangle", 0.14, 0);
    this.tone(1108, 0.09, "triangle", 0.14, 0.07);
    this.tone(1319, 0.1, "triangle", 0.14, 0.14);
    this.tone(1760, 0.24, "sine", 0.15, 0.21);
  },

  playVipArrive() {
    this.tone(659, 0.1, "sine", 0.1, 0);
    this.tone(988, 0.16, "sine", 0.1, 0.09);
  },

  playUnlock() {
    this.tone(523, 0.1, "triangle", 0.14, 0);
    this.tone(659, 0.1, "triangle", 0.14, 0.08);
    this.tone(784, 0.12, "triangle", 0.14, 0.16);
    this.tone(1046, 0.24, "triangle", 0.15, 0.24);
  },

  playMissionClaim() {
    this.tone(587, 0.09, "triangle", 0.14, 0);
    this.tone(880, 0.11, "triangle", 0.14, 0.08);
    this.tone(1174, 0.22, "sine", 0.15, 0.17);
  },

  playRushStart() {
    this.tone(440, 0.09, "sawtooth", 0.09, 0);
    this.tone(659, 0.09, "sawtooth", 0.09, 0.07);
    this.tone(880, 0.11, "sawtooth", 0.1, 0.14);
    this.tone(1319, 0.28, "triangle", 0.15, 0.22);
  },

  playCool() {
    this.tone(420, 0.16, "sine", 0.11, 0, 920);
  },

  playBoost() {
    this.tone(360, 0.09, "sawtooth", 0.06, 0, 740);
  },

  playError() {
    this.tone(190, 0.14, "sawtooth", 0.08, 0, 140);
  }
};