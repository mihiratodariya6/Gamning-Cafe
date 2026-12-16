const GAME_CONFIG = {
  SAVE_KEY: "neon_gaming_cafe_3d_v3",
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
      baseCost: 18000,
      x: 8.65,
      z: 0
    }
  },

  // Tier names shown as each part levels up (Lv.1 to Lv.6)
  PART_TIERS: ["Basic", "Standard", "Gaming", "RGB Pro", "Ultra", "Legend"],

  // Individual Parts per Setup Type — each upgrade gives +2%, +3%, +4%... income + faster play time + 3D visual upgrade
  STATION_PARTS: {
    pc: [
      { id: "table", name: "Gaming Table", icon: "🪵", basePct: 2, costWeight: 0.85, maxLevel: 6 },
      { id: "chair", name: "Gaming Chair", icon: "🪑", basePct: 2, costWeight: 0.95, maxLevel: 6 },
      { id: "gear", name: "Keyboard & Mouse", icon: "⌨️", basePct: 3, costWeight: 1.0, maxLevel: 6 },
      { id: "monitor", name: "Monitor Display", icon: "🖥️", basePct: 3, costWeight: 1.15, maxLevel: 6 },
      { id: "rig", name: "PC Tower (CPU/GPU)", icon: "⚡", basePct: 4, costWeight: 1.3, maxLevel: 6 }
    ],
    rgb: [
      { id: "table", name: "RGB Neon Desk", icon: "🪵", basePct: 2, costWeight: 0.85, maxLevel: 6 },
      { id: "chair", name: "Racing Chair", icon: "🪑", basePct: 2, costWeight: 0.95, maxLevel: 6 },
      { id: "gear", name: "Mechanical Gear", icon: "⌨️", basePct: 3, costWeight: 1.0, maxLevel: 6 },
      { id: "monitor", name: "Dual 144Hz Screens", icon: "🖥️", basePct: 3, costWeight: 1.15, maxLevel: 6 },
      { id: "rig", name: "RTX Liquid Rig", icon: "⚡", basePct: 4, costWeight: 1.3, maxLevel: 6 }
    ],
    ps5: [
      { id: "table", name: "TV Console Stand", icon: "🪵", basePct: 2, costWeight: 0.85, maxLevel: 6 },
      { id: "chair", name: "Plush Lounge Sofa", icon: "🛋️", basePct: 2, costWeight: 0.95, maxLevel: 6 },
      { id: "gear", name: "DualSense Controllers", icon: "🎮", basePct: 3, costWeight: 1.0, maxLevel: 6 },
      { id: "monitor", name: "4K OLED Smart TV", icon: "📺", basePct: 3, costWeight: 1.15, maxLevel: 6 },
      { id: "rig", name: "PS5 Pro Console", icon: "⚡", basePct: 4, costWeight: 1.3, maxLevel: 6 }
    ],
    vr: [
      { id: "table", name: "VR Motion Floor", icon: "⭕", basePct: 2, costWeight: 0.85, maxLevel: 6 },
      { id: "chair", name: "Sensor Arch Frame", icon: "🏗️", basePct: 2, costWeight: 0.95, maxLevel: 6 },
      { id: "gear", name: "Motion Trackers", icon: "📡", basePct: 3, costWeight: 1.0, maxLevel: 6 },
      { id: "monitor", name: "8K VR Headset", icon: "🥽", basePct: 3, costWeight: 1.15, maxLevel: 6 },
      { id: "rig", name: "VR Supercomputer", icon: "⚡", basePct: 4, costWeight: 1.3, maxLevel: 6 }
    ],
    streamer: [
      { id: "table", name: "Studio Desk", icon: "🪵", basePct: 2, costWeight: 0.85, maxLevel: 6 },
      { id: "chair", name: "Creator Chair", icon: "🪑", basePct: 2, costWeight: 0.95, maxLevel: 6 },
      { id: "gear", name: "Studio Mic & Deck", icon: "🎙️", basePct: 3, costWeight: 1.0, maxLevel: 6 },
      { id: "monitor", name: "4K Cam & Ring Light", icon: "📸", basePct: 3, costWeight: 1.15, maxLevel: 6 },
      { id: "rig", name: "Dual Stream PC", icon: "⚡", basePct: 4, costWeight: 1.3, maxLevel: 6 }
    ],
    racing: [
      { id: "table", name: "Cockpit Chassis", icon: "🏎️", basePct: 2, costWeight: 0.85, maxLevel: 6 },
      { id: "chair", name: "F1 Bucket Seat", icon: "🪑", basePct: 2, costWeight: 0.95, maxLevel: 6 },
      { id: "gear", name: "Direct-Drive Wheel", icon: "🛞", basePct: 3, costWeight: 1.0, maxLevel: 6 },
      { id: "monitor", name: "Triple Curved Display", icon: "🖥️", basePct: 3, costWeight: 1.15, maxLevel: 6 },
      { id: "rig", name: "Hydraulic Motion Rig", icon: "⚡", basePct: 4, costWeight: 1.3, maxLevel: 6 }
    ],
    esports: [
      { id: "table", name: "Pro Arena Desk", icon: "🪵", basePct: 2, costWeight: 0.85, maxLevel: 6 },
      { id: "chair", name: "Championship Throne", icon: "👑", basePct: 2, costWeight: 0.95, maxLevel: 6 },
      { id: "gear", name: "Esports Pro Gear", icon: "⌨️", basePct: 3, costWeight: 1.0, maxLevel: 6 },
      { id: "monitor", name: "360Hz Tournament Panel", icon: "🖥️", basePct: 3, costWeight: 1.15, maxLevel: 6 },
      { id: "rig", name: "Extreme Pro Rig", icon: "⚡", basePct: 4, costWeight: 1.3, maxLevel: 6 }
    ]
  },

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
      basePartCost: 45,
      baseIncome: 50,
      basePlayTime: 35.0,
      minPlayTime: 15.0,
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
      unlockCost: 220,
      basePartCost: 85,
      baseIncome: 80,
      basePlayTime: 38.0,
      minPlayTime: 15.0,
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
      unlockCost: 750,
      basePartCost: 220,
      baseIncome: 160,
      basePlayTime: 42.0,
      minPlayTime: 16.0,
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
      unlockCost: 1800,
      basePartCost: 450,
      baseIncome: 260,
      basePlayTime: 45.0,
      minPlayTime: 16.0,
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
      unlockCost: 4500,
      basePartCost: 950,
      baseIncome: 480,
      basePlayTime: 50.0,
      minPlayTime: 18.0,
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
      unlockCost: 10000,
      basePartCost: 1900,
      baseIncome: 900,
      basePlayTime: 55.0,
      minPlayTime: 18.0,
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
      unlockCost: 22000,
      basePartCost: 3800,
      baseIncome: 1500,
      basePlayTime: 58.0,
      minPlayTime: 20.0,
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
      unlockCost: 42000,
      basePartCost: 6800,
      baseIncome: 2400,
      basePlayTime: 60.0,
      minPlayTime: 20.0,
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
      unlockCost: 80000,
      basePartCost: 12500,
      baseIncome: 4200,
      basePlayTime: 65.0,
      minPlayTime: 22.0,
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
      unlockCost: 150000,
      basePartCost: 24000,
      baseIncome: 7500,
      basePlayTime: 70.0,
      minPlayTime: 22.0,
      color: 0xfacc15
    }
  ],

  STAFF: [
    {
      id: "cashier",
      name: "Auto Cashier",
      desc: "Checks in gamers automatically before counter timer ends",
      baseCost: 350,
      maxLevel: 6
    },
    {
      id: "technician",
      name: "Cafe Technician",
      desc: "Automatically cools overheated setups across all zones",
      baseCost: 750,
      maxLevel: 6
    }
  ],

  CAFE_UPGRADES: [
    {
      id: "patience",
      name: "Waiting Lounge (Counter Timer)",
      desc: "+5s extra waiting time at cash counter (20s up to 45s)",
      baseCost: 200,
      maxLevel: 5
    },
    {
      id: "wifi",
      name: "Fiber Wi-Fi Router",
      desc: "Gamers arrive faster + installs router on wall",
      baseCost: 260,
      maxLevel: 8
    },
    {
      id: "ac",
      name: "Split AC Cooling",
      desc: "+10% earnings per session + installs AC on wall",
      baseCost: 480,
      maxLevel: 10
    },
    {
      id: "snacks",
      name: "Energy Drinks Machine",
      desc: "Chance for +40% bonus tip + adds vending machine",
      baseCost: 950,
      maxLevel: 6
    }
  ]
};