const GAME_CONFIG = {
  SAVE_KEY: "neon_gaming_cafe_3d_v2",
  MAX_QUEUE: 5,

  // Base counter waiting time: 20s (upgradeable up to 45s in Expand/Upgrades)
  PATIENCE_SECONDS: 20,

  // Outside VIP Sponsor config
  VIP_SPAWN_POS: { x: 11.5, z: 7.2 },
  VIP_WAIT_POS: { x: 4.9, z: 7.2 },
  VIP_SPAWN_INTERVAL: 30,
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
      baseCost: 14000,
      x: 8.65,
      z: 0
    }
  },

  // Slow start -> Speed upgrades lower time smoothly (minimum 15s-22s at Max)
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
      baseUpgradeCost: 60,
      baseSpeedCost: 75,
      baseIncome: 25,
      basePlayTime: 35.0,
      minPlayTime: 15.0,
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
      unlockCost: 140,
      baseUpgradeCost: 110,
      baseSpeedCost: 130,
      baseIncome: 40,
      basePlayTime: 38.0,
      minPlayTime: 15.0,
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
      unlockCost: 520,
      baseUpgradeCost: 260,
      baseSpeedCost: 300,
      baseIncome: 85,
      basePlayTime: 42.0,
      minPlayTime: 16.0,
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
      unlockCost: 1350,
      baseUpgradeCost: 520,
      baseSpeedCost: 580,
      baseIncome: 140,
      basePlayTime: 45.0,
      minPlayTime: 16.0,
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
      unlockCost: 3400,
      baseUpgradeCost: 1100,
      baseSpeedCost: 1200,
      baseIncome: 270,
      basePlayTime: 50.0,
      minPlayTime: 18.0,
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
      unlockCost: 7500,
      baseUpgradeCost: 2200,
      baseSpeedCost: 2400,
      baseIncome: 520,
      basePlayTime: 55.0,
      minPlayTime: 18.0,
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
      unlockCost: 16000,
      baseUpgradeCost: 4200,
      baseSpeedCost: 4600,
      baseIncome: 900,
      basePlayTime: 58.0,
      minPlayTime: 20.0,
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
      unlockCost: 30000,
      baseUpgradeCost: 7500,
      baseSpeedCost: 8200,
      baseIncome: 1500,
      basePlayTime: 60.0,
      minPlayTime: 20.0,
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
      unlockCost: 58000,
      baseUpgradeCost: 13500,
      baseSpeedCost: 14500,
      baseIncome: 2600,
      basePlayTime: 65.0,
      minPlayTime: 22.0,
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
      unlockCost: 115000,
      baseUpgradeCost: 26000,
      baseSpeedCost: 28000,
      baseIncome: 4800,
      basePlayTime: 70.0,
      minPlayTime: 22.0,
      speedMaxLevel: 10,
      color: 0xfacc15
    }
  ],

  STAFF: [
    {
      id: "cashier",
      name: "Auto Cashier",
      desc: "Checks in gamers automatically before counter timer ends",
      baseCost: 280,
      maxLevel: 6
    },
    {
      id: "technician",
      name: "Cafe Technician",
      desc: "Automatically cools overheated setups across all zones",
      baseCost: 600,
      maxLevel: 6
    }
  ],

  CAFE_UPGRADES: [
    {
      id: "patience",
      name: "Waiting Lounge (Counter Timer)",
      desc: "+5s extra waiting time at cash counter (20s up to 45s)",
      baseCost: 160,
      maxLevel: 5
    },
    {
      id: "wifi",
      name: "Fiber Wi-Fi Router",
      desc: "Gamers arrive faster + installs router on wall",
      baseCost: 200,
      maxLevel: 8
    },
    {
      id: "ac",
      name: "Split AC Cooling",
      desc: "+10% earnings per session + installs AC on wall",
      baseCost: 380,
      maxLevel: 10
    },
    {
      id: "snacks",
      name: "Energy Drinks Machine",
      desc: "Chance for +40% bonus tip + adds vending machine",
      baseCost: 800,
      maxLevel: 6
    }
  ]
};