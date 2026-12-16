const GAME_CONFIG = {
  WIDTH: 400,
  HEIGHT: 520,
  SAVE_KEY: "neon_gaming_cafe_v1",
  MAX_QUEUE: 5,

  DOOR: { x: 340, y: 495 },
  COUNTER: { x: 115, y: 435, w: 110, h: 42 },
  CASHIER_POS: { x: 115, y: 402 },

  QUEUE_SPOTS: [
    { x: 185, y: 455 },
    { x: 220, y: 455 },
    { x: 255, y: 455 },
    { x: 290, y: 455 },
    { x: 325, y: 455 }
  ],

  STATIONS: [
    {
      id: 0,
      name: "Normal PC #1",
      type: "pc",
      x: 82,
      y: 125,
      unlockCost: 0,
      baseUpgradeCost: 45,
      baseIncome: 18,
      playTime: 4.5,
      color: "#38bdf8"
    },
    {
      id: 1,
      name: "Normal PC #2",
      type: "pc",
      x: 318,
      y: 125,
      unlockCost: 90,
      baseUpgradeCost: 70,
      baseIncome: 24,
      playTime: 4.5,
      color: "#38bdf8"
    },
    {
      id: 2,
      name: "RGB Rig #1",
      type: "rgb",
      x: 82,
      y: 225,
      unlockCost: 280,
      baseUpgradeCost: 140,
      baseIncome: 52,
      playTime: 5.0,
      color: "#c084fc"
    },
    {
      id: 3,
      name: "RGB Rig #2",
      type: "rgb",
      x: 318,
      y: 225,
      unlockCost: 600,
      baseUpgradeCost: 240,
      baseIncome: 80,
      playTime: 5.0,
      color: "#c084fc"
    },
    {
      id: 4,
      name: "PS5 Lounge",
      type: "ps5",
      x: 82,
      y: 325,
      unlockCost: 1400,
      baseUpgradeCost: 520,
      baseIncome: 165,
      playTime: 5.5,
      color: "#00f0ff"
    },
    {
      id: 5,
      name: "VR Pro Booth",
      type: "vr",
      x: 318,
      y: 325,
      unlockCost: 3200,
      baseUpgradeCost: 950,
      baseIncome: 340,
      playTime: 6.0,
      color: "#ff2e97"
    }
  ],

  STAFF: [
    {
      id: "cashier",
      name: "Auto Cashier",
      desc: "Automatically checks in gamers at the counter",
      baseCost: 180,
      maxLevel: 5
    },
    {
      id: "technician",
      name: "Cafe Technician",
      desc: "Automatically cools & cleans overheated setups",
      baseCost: 350,
      maxLevel: 5
    }
  ],

  CAFE_UPGRADES: [
    {
      id: "wifi",
      name: "Fiber Wi-Fi",
      desc: "Attracts gamers faster to your cafe",
      baseCost: 120,
      maxLevel: 6
    },
    {
      id: "ac",
      name: "Neon AC Cooling",
      desc: "+20% earnings on every gaming session",
      baseCost: 220,
      maxLevel: 8
    },
    {
      id: "snacks",
      name: "Energy Drinks & Snacks",
      desc: "Chance for +50% bonus tip after playing",
      baseCost: 450,
      maxLevel: 5
    }
  ]
};