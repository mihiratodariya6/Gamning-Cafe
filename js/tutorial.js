const Tutorial = {
  KEY: "neon_cafe_tutorial_done_v1",
  step: 0,
  el: null,
  timer: null,

  STEPS: [
    {
      badge: "STEP 1 / 4",
      title: "👇 Check In First Gamer",
      text: "Tap the white Cash Counter to send the waiting gamer to PC #1 before the 20s timer runs out!",
      manualNext: false
    },
    {
      badge: "STEP 2 / 4",
      title: "🔧 Upgrade PC Parts",
      text: "Tap directly on Normal PC #1 in 3D to open its Parts menu and upgrade Table, Chair, or Monitor!",
      manualNext: true,
      btnText: "Next 👉"
    },
    {
      badge: "STEP 3 / 4",
      title: "🎯 Missions & Expansion",
      text: "Claim bonus cash from the Top Mission Bar. Use bottom buttons to hire Staff, expand 4 Zones, and unlock 3 Cafes!",
      manualNext: true,
      btnText: "Next 👉"
    },
    {
      badge: "STEP 4 / 4",
      title: "📱 Slide, Zoom & 2X Boost",
      text: "Slide with 1 finger to move around, pinch with 2 fingers to zoom, and tap Left AD buttons for 2X Cash!",
      manualNext: true,
      btnText: "Let's Play! 🚀"
    }
  ],

  init() {
    if (localStorage.getItem(this.KEY) === "1") return;

    // Skip automatically if returning player already served gamers
    if (
      typeof GameState !== "undefined" &&
      GameState.data &&
      GameState.data.stats &&
      GameState.data.stats.gamersServed >= 2
    ) {
      localStorage.setItem(this.KEY, "1");
      return;
    }

    this.createUI();
    this.renderStep();
    this.timer = setInterval(() => this.checkProgress(), 350);
  },

  createUI() {
    const box = document.createElement("div");
    box.id = "tutorial-card";
    box.className = "tutorial-card";
    box.innerHTML = `
      <div class="tut-top">
        <span id="tut-badge" class="tut-badge">STEP 1 / 4</span>
        <button id="tut-skip" class="tut-skip">Skip ✕</button>
      </div>
      <div id="tut-title" class="tut-title"></div>
      <div id="tut-text" class="tut-text"></div>
      <button id="tut-next" class="tut-next hidden">Next 👉</button>
    `;
    document.getElementById("app").appendChild(box);
    this.el = box;

    document.getElementById("tut-skip").addEventListener("click", () => this.finish());
    document.getElementById("tut-next").addEventListener("click", () => this.nextStep());
  },

  renderStep() {
    if (!this.el) return;
    const s = this.STEPS[this.step];
    if (!s) {
      this.finish();
      return;
    }

    document.getElementById("tut-badge").textContent = s.badge;
    document.getElementById("tut-title").textContent = s.title;
    document.getElementById("tut-text").textContent = s.text;

    const nextBtn = document.getElementById("tut-next");
    if (s.manualNext) {
      nextBtn.textContent = s.btnText || "Next 👉";
      nextBtn.classList.remove("hidden");
    } else {
      nextBtn.classList.add("hidden");
    }
  },

  checkProgress() {
    if (this.step === 0 && typeof Entities !== "undefined") {
      // Auto-advance as soon as player checks in their first gamer!
      const seated = Object.keys(Entities.occupiedStations || {}).length > 0;
      const served = GameState.data && GameState.data.stats.gamersServed > 0;
      if (seated || served) {
        this.nextStep();
      }
    } else if (this.step === 1 && typeof GameState !== "undefined") {
      // Auto-advance if player upgrades any part
      if (GameState.data && GameState.data.stats.partsUpgraded > 0) {
        this.nextStep();
      }
    }
  },

  nextStep() {
    this.step += 1;
    if (this.step >= this.STEPS.length) {
      this.finish();
    } else {
      if (typeof SoundFX !== "undefined") SoundFX.playCheckIn();
      this.renderStep();
    }
  },

  finish() {
    localStorage.setItem(this.KEY, "1");
    if (this.timer) clearInterval(this.timer);
    if (this.el) {
      this.el.remove();
      this.el = null;
    }
  }
};

window.addEventListener("DOMContentLoaded", () => {
  setTimeout(() => Tutorial.init(), 600);
});