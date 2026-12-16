const GAME_CONFIG = {
  SAVE_KEY: "neon_gaming_cafe_3d_v2",
  MAX_QUEUE: 5,

  // 15-second rule: starts ONLY when customer reaches front of cash counter
  PATIENCE_SECONDS: 15,

  // Outside VIP Sponsor config
  VIP_SPAWN_POS: { x: 11.5, z: 7.2 },
  VIP_WAIT_POS: { x: 4.9, z: 7.2 },
  VIP_SPAWN_INTERVAL: 28,
  VIP_WAIT_SECONDS: 22,

  // Room World Coordinates
  DOOR: { x: 4.3, z: 5.2 },
  COUNTER: { x: -1.4, z: 3.7 },
  CASHIER_POS: { x: -1.4, z: 2.85 },

  QUEUE_SPOTS: [
    { x: -1.4, z: 4.85 },
    { x: -0.25, z: 4.85 },
    { x: 0.9, z: 4.85 },
    { x: 2.05, z: 4.85 },
    { x: 3.2, z: 4.85 }
  ],

  EXPANSIONS: {
    zone2: {
      id: "zone2",
      name: "Pro Streaming & Esports Wing",
      desc: "Doubles cafe floor size + unlocks 4 Pro Setups",
      baseCost: 12000,
      x: 8.65,
      z: 0
    }
  },

  // Slow starting play times — upgrade Speed on each setup to make sessions faster!
  STATIONS: [
    // --- ZONE 1 (Main Cafe) ---
    {
      id: 0,
      zone: 1,
      name: "Normal PC #1",
      type: "pc",
      x: -2.4,
      z: -4.2,
      seatX: -2.4,
      seatZ: -3.05,
      rotY: 0,
      sitRotY: Math.PI,
      unlockCost: 0,
      baseUpgradeCost: 50,
      baseSpeedCost: 60,
      baseIncome: 15,
      basePlayTime: 15.0,
      minPlayTime: 4.0,
      speedMaxLevel: 10,
      color: 0x38bdf8
    },
    {
      id: 1,
      zone: 1,
      name: "Normal PC #2",
      type: "pc",
      x: 0.4,
      z: -4.2,
      seatX: 0.4,
      seatZ: -3.05,
      rotY: 0,
      sitRotY: Math.PI,
      unlockCost: 130,
      baseUpgradeCost: 90,
      baseSpeedCost: 105,
      baseIncome: 24,
      basePlayTime: 16.0,
      minPlayTime: 4.2,
      speedMaxLevel: 10,
      color: 0x38bdf8
    },
    {
      id: 2,
      zone: 1,
      name: "RGB Rig #1",
      type: "rgb",
      x: 3.2,
      z: -4.2,
      seatX: 3.2,
      seatZ: -3.05,
      rotY: 0,
      sitRotY: Math.PI,
      unlockCost: 480,
      baseUpgradeCost: 220,
      baseSpeedCost: 250,
      baseIncome: 52,
      basePlayTime: 18.0,
      minPlayTime: 4.5,
      speedMaxLevel: 10,
      color: 0xc084fc
    },
    {
      id: 3,
      zone: 1,
      name: "RGB Rig #2",
      type: "rgb",
      x: -3.9,
      z: -1.1,
      seatX: -2.75,
      seatZ: -1.1,
      rotY: Math.PI / 2,
      sitRotY: -Math.PI / 2,
      unlockCost: 1200,
      baseUpgradeCost: 450,
      baseSpeedCost: 500,
      baseIncome: 88,
      basePlayTime: 18.5,
      minPlayTime: 4.5,
      speedMaxLevel: 10,
      color: 0xa855f7
    },
    {
      id: 4,
      zone: 1,
      name: "PS5 Lounge",
      type: "ps5",
      x: -3.9,
      z: 1.55,
      seatX: -2.5,
      seatZ: 1.55,
      rotY: Math.PI / 2,
      sitRotY: -Math.PI / 2,
      unlockCost: 3000,
      baseUpgradeCost: 950,
      baseSpeedCost: 1050,
      baseIncome: 175,
      basePlayTime: 20.0,
      minPlayTime: 5.0,
      speedMaxLevel: 10,
      color: 0x00e5ff
    },
    {
      id: 5,
      zone: 1,
      name: "VR Pro Booth",
      type: "vr",
      x: 2.7,
      z: -0.2,
      seatX: 2.7,
      seatZ: -0.2,
      rotY: 0,
      sitRotY: 0,
      unlockCost: 6800,
      baseUpgradeCost: 1900,
      baseSpeedCost: 2100,
      baseIncome: 340,
      basePlayTime: 22.0,
      minPlayTime: 5.5,
      speedMaxLevel: 10,
      color: 0xff2e97
    },

    // --- ZONE 2 (Expanded Pro Streaming & Esports Wing) ---
    {
      id: 6,
      zone: 2,
      name: "Streamer Rig #1",
      type: "streamer",
      x: 6.9,
      z: -4.2,
      seatX: 6.9,
      seatZ: -3.05,
      rotY: 0,
      sitRotY: Math.PI,
      unlockCost: 15000,
      baseUpgradeCost: 3800,
      baseSpeedCost: 4200,
      baseIncome: 620,
      basePlayTime: 22.0,
      minPlayTime: 5.5,
      speedMaxLevel: 10,
      color: 0xff2e97
    },
    {
      id: 7,
      zone: 2,
      name: "Streamer Rig #2",
      type: "streamer",
      x: 9.8,
      z: -4.2,
      seatX: 9.8,
      seatZ: -3.05,
      rotY: 0,
      sitRotY: Math.PI,
      unlockCost: 28000,
      baseUpgradeCost: 6800,
      baseSpeedCost: 7500,
      baseIncome: 1050,
      basePlayTime: 23.0,
      minPlayTime: 5.5,
      speedMaxLevel: 10,
      color: 0x00f0ff
    },
    {
      id: 8,
      zone: 2,
      name: "Racing Sim Cockpit",
      type: "racing",
      x: 7.3,
      z: 0.6,
      seatX: 7.3,
      seatZ: 0.85,
      rotY: 0,
      sitRotY: Math.PI,
      unlockCost: 55000,
      baseUpgradeCost: 12500,
      baseSpeedCost: 13500,
      baseIncome: 1850,
      basePlayTime: 24.0,
      minPlayTime: 6.0,
      speedMaxLevel: 10,
      color: 0xff4757
    },
    {
      id: 9,
      zone: 2,
      name: "Esports Pro Pod",
      type: "esports",
      x: 10.3,
      z: 1.5,
      seatX: 10.3,
      seatZ: 2.65,
      rotY: 0,
      sitRotY: Math.PI,
      unlockCost: 110000,
      baseUpgradeCost: 24000,
      baseSpeedCost: 26000,
      baseIncome: 3500,
      basePlayTime: 26.0,
      minPlayTime: 6.5,
      speedMaxLevel: 10,
      color: 0xfacc15
    }
  ],

  STAFF: [
    {
      id: "cashier",
      name: "Auto Cashier",
      desc: "Checks in gamers fast before 15s timer runs out",
      baseCost: 250,
      maxLevel: 6
    },
    {
      id: "technician",
      name: "Cafe Technician",
      desc: "Automatically cools overheated setups across all zones",
      baseCost: 550,
      maxLevel: 6
    }
  ],

  CAFE_UPGRADES: [
    {
      id: "wifi",
      name: "Fiber Wi-Fi Router",
      desc: "Gamers arrive faster + installs router on wall",
      baseCost: 180,
      maxLevel: 8
    },
    {
      id: "ac",
      name: "Split AC Cooling",
      desc: "+10% earnings per session + installs AC on wall",
      baseCost: 350,
      maxLevel: 10
    },
    {
      id: "snacks",
      name: "Energy Drinks Machine",
      desc: "Chance for +40% bonus tip + adds vending machine",
      baseCost: 750,
      maxLevel: 6
    }
  ]
};