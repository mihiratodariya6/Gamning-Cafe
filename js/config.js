const GAME_CONFIG = {
  SAVE_KEY: "neon_gaming_cafe_3d_v2",
  MAX_QUEUE: 5,

  // 3D Room World Coordinates (X: left-right, Z: back-front)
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

  STATIONS: [
    {
      id: 0,
      name: "Normal PC #1",
      type: "pc",
      x: -2.4,
      z: -4.2,
      seatX: -2.4,
      seatZ: -3.05,
      rotY: 0,
      sitRotY: Math.PI,
      unlockCost: 0,
      baseUpgradeCost: 45,
      baseIncome: 18,
      playTime: 4.5,
      color: 0x38bdf8
    },
    {
      id: 1,
      name: "Normal PC #2",
      type: "pc",
      x: 0.4,
      z: -4.2,
      seatX: 0.4,
      seatZ: -3.05,
      rotY: 0,
      sitRotY: Math.PI,
      unlockCost: 90,
      baseUpgradeCost: 70,
      baseIncome: 25,
      playTime: 4.5,
      color: 0x38bdf8
    },
    {
      id: 2,
      name: "RGB Rig #1",
      type: "rgb",
      x: 3.2,
      z: -4.2,
      seatX: 3.2,
      seatZ: -3.05,
      rotY: 0,
      sitRotY: Math.PI,
      unlockCost: 260,
      baseUpgradeCost: 135,
      baseIncome: 52,
      playTime: 5.0,
      color: 0xc084fc
    },
    {
      id: 3,
      name: "RGB Rig #2",
      type: "rgb",
      x: -3.9,
      z: -1.1,
      seatX: -2.75,
      seatZ: -1.1,
      rotY: Math.PI / 2,
      sitRotY: -Math.PI / 2,
      unlockCost: 580,
      baseUpgradeCost: 240,
      baseIncome: 82,
      playTime: 5.0,
      color: 0xa855f7
    },
    {
      id: 4,
      name: "PS5 Lounge",
      type: "ps5",
      x: -3.9,
      z: 1.55,
      seatX: -2.5,
      seatZ: 1.55,
      rotY: Math.PI / 2,
      sitRotY: -Math.PI / 2,
      unlockCost: 1350,
      baseUpgradeCost: 500,
      baseIncome: 165,
      playTime: 5.5,
      color: 0x00e5ff
    },
    {
      id: 5,
      name: "VR Pro Booth",
      type: "vr",
      x: 2.7,
      z: -0.2,
      seatX: 2.7,
      seatZ: -0.2,
      rotY: 0,
      sitRotY: 0,
      unlockCost: 3000,
      baseUpgradeCost: 900,
      baseIncome: 340,
      playTime: 6.0,
      color: 0xff2e97
    }
  ],

  STAFF: [
    {
      id: "cashier",
      name: "Auto Cashier",
      desc: "Automatically checks in gamers at the counter",
      baseCost: 160,
      maxLevel: 5
    },
    {
      id: "technician",
      name: "Cafe Technician",
      desc: "Automatically cools overheated setups",
      baseCost: 320,
      maxLevel: 5
    }
  ],

  CAFE_UPGRADES: [
    {
      id: "wifi",
      name: "Fiber Wi-Fi Router",
      desc: "Gamers arrive much faster + installs router on wall",
      baseCost: 110,
      maxLevel: 6
    },
    {
      id: "ac",
      name: "Split AC Cooling",
      desc: "+20% earnings per session + installs AC on wall",
      baseCost: 200,
      maxLevel: 8
    },
    {
      id: "snacks",
      name: "Energy Drinks Machine",
      desc: "Chance for +50% bonus tip + adds vending machine",
      baseCost: 420,
      maxLevel: 5
    }
  ]
};