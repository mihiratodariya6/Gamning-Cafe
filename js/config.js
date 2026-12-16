const GAME_CONFIG = {
  SAVE_KEY: "neon_gaming_cafe_3d_v4",
  LEGACY_SAVE_KEY: "neon_gaming_cafe_3d_v3",
  MAX_QUEUE: 6,
  PATIENCE_SECONDS: 20,

  VIP_SPAWN_POS: { x: 12.5, z: 7.2 },
  VIP_WAIT_POS: { x: 4.9, z: 7.2 },
  VIP_SPAWN_INTERVAL: 30,
  VIP_WAIT_SECONDS: 22,

  DOOR: { x: 4.3, z: 5.2 },
  COUNTER: { x: -1.4, z: 3.7 },
  CASHIER_POS: { x: -1.4, z: 2.85 },

  QUEUE_SPOTS: [
    { x: -1.4, z: 4.85 },
    { x: -0.35, z: 4.85 },
    { x: 0.7, z: 4.85 },
    { x: 1.75, z: 4.85 },
    { x: 2.8, z: 4.85 },
    { x: 3.8, z: 4.85 }
  ],

  CAFES: [
    {
      id: "street",
      name: "Street Cyber Cafe",
      shortName: "STREET CYBER CAFE",
      icon: "🌃",
      desc: "Expandable 4-Zone street gaming empire (20 Setups).",
      unlockCost: 0,
      incomeMult: 1,
      costMult: 1,
      badgeBg: "linear-gradient(135deg, #0284c7, #1e1b4b)",
      theme: {
        bgCss: "radial-gradient(circle at 50% 35%, #2b3563 0%, #161b33 100%)",
        ground: 0x1a2238,
        grass: 0x1e5631,
        floorA: 0x354063,
        floorB: 0x2b3452,
        z2A: 0x3b2f63,
        z2B: 0x2d244d,
        carpet: 0x232c4d,
        wall: 0x242d4a,
        trim: 0x3b4875,
        neon1: 0x00f0ff,
        neon2: 0xff2e97,
        neonZ2: 0xfacc15
      }
    },
    {
      id: "mall",
      name: "Cyber Mall Neon Hub",
      shortName: "MALL NEON HUB",
      icon: "🛍️",
      desc: "Luxury purple & teal 4-Zone mall hub (3x Cash, 20 Setups)!",
      unlockCost: 45000,
      incomeMult: 3,
      costMult: 2.5,
      badgeBg: "linear-gradient(135deg, #c026d3, #4c1d95)",
      theme: {
        bgCss: "radial-gradient(circle at 50% 35%, #3f1d5c 0%, #170d26 100%)",
        ground: 0x1f1433,
        grass: 0x2a234f,
        floorA: 0x4b3575,
        floorB: 0x3b2861,
        z2A: 0x1d4e68,
        z2B: 0x163d52,
        carpet: 0x6b21a8,
        wall: 0x311b52,
        trim: 0x7e22ce,
        neon1: 0xff2e97,
        neon2: 0x00f0ff,
        neonZ2: 0x22ff88
      }
    },
    {
      id: "arena",
      name: "Grand Esports Arena",
      shortName: "ESPORTS ARENA",
      icon: "🏆",
      desc: "Championship gold & black 4-Zone mega arena (8x Cash, 20 Setups)!",
      unlockCost: 250000,
      incomeMult: 8,
      costMult: 6,
      badgeBg: "linear-gradient(135deg, #eab308, #991b1b)",
      theme: {
        bgCss: "radial-gradient(circle at 50% 35%, #451a1a 0%, #120c14 100%)",
        ground: 0x171219,
        grass: 0x261c24,
        floorA: 0x2b2533,
        floorB: 0x1e1a24,
        z2A: 0x422006,
        z2B: 0x301704,
        carpet: 0x7f1d1d,
        wall: 0x1c1917,
        trim: 0xb45309,
        neon1: 0xfacc15,
        neon2: 0xff3b5c,
        neonZ2: 0xffe066
      }
    }
  ],

  SNACK_BAR: {
    name: "Coffee & Snack Bar",
    desc: "Gamers stop here for coffee & snacks after playing!",
    x: 4.55,
    z: 2.2,
    standX: 3.55,
    standZ: 2.2,
    unlockCost: 650,
    baseUpgradeCost: 480,
    baseIncome: 45,
    serveTime: 3.2,
    maxLevel: 8
  },

  RUSH: {
    duration: 20,
    multiplier: 2,
    hypePerSession: 20,
    hypePerSnack: 10
  },

  MISSIONS: [
    { id: 1, title: "Serve 3 Gamers", type: "gamersServed", target: 3, reward: 120 },
    { id: 2, title: "Upgrade 2 PC Parts", type: "partsUpgraded", target: 2, reward: 180 },
    { id: 3, title: "Unlock Normal PC #2", type: "stationUnlocked", stationId: 1, target: 1, reward: 260 },
    { id: 4, title: "Hire Auto Cashier", type: "staffLevel", staffId: "cashier", target: 1, reward: 400 },
    { id: 5, title: "Open Coffee & Snack Bar", type: "snackBarLevel", target: 1, reward: 550 },
    { id: 6, title: "Serve 5 Coffee Orders", type: "snacksServed", target: 5, reward: 650 },
    { id: 7, title: "Trigger Esports Rush 2x", type: "rushesUsed", target: 1, reward: 800 },
    { id: 8, title: "Unlock RGB Rig #1", type: "stationUnlocked", stationId: 2, target: 1, reward: 1000 },
    { id: 9, title: "Hire Cafe Technician", type: "staffLevel", staffId: "technician", target: 1, reward: 1200 },
    { id: 10, title: "Upgrade 12 Total Parts", type: "partsUpgraded", target: 12, reward: 1800 },
    { id: 11, title: "Unlock PS5 Lounge", type: "stationUnlocked", stationId: 4, target: 1, reward: 3500 },
    { id: 12, title: "Expand Pro Wing (Zone 2)", type: "zone2", target: 1, reward: 8500 },
    { id: 13, title: "Expand Tournament Hall (Zone 3)", type: "zone3", target: 1, reward: 18000 },
    { id: 14, title: "Expand VIP Stadium (Zone 4)", type: "zone4", target: 1, reward: 35000 }
  ],

  // 3 Major Land Expansions -> 4 Huge Connected Zones!
  EXPANSIONS: {
    zone2: {
      id: "zone2",
      name: "Zone 2: Pro Streaming Wing",
      shortLabel: "ZONE 2 WING",
      desc: "Expands cafe right + unlocks 4 Pro Setups",
      baseCost: 18000,
      x: 8.85,
      z: 0
    },
    zone3: {
      id: "zone3",
      name: "Zone 3: Mega Tournament Hall",
      shortLabel: "ZONE 3 HALL",
      desc: "Opens back wall + unlocks 6 huge Gaming Setups!",
      baseCost: 48000,
      x: 0.0,
      z: -9.6
    },
    zone4: {
      id: "zone4",
      name: "Zone 4: VIP Esports Stadium",
      shortLabel: "ZONE 4 STADIUM",
      desc: "Opens back-right luxury hall + 4 Ultra Pro Setups!",
      baseCost: 120000,
      x: 8.85,
      z: -9.6
    }
  },

  PART_TIERS: ["Basic", "Standard", "Gaming", "RGB Pro", "Ultra", "Legend"],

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

  // 20 TOTAL SETUPS ACROSS 4 MASSIVE ZONES PER CAFE!
  STATIONS: [
    // --- ZONE 1 (Main Hall: 6 Setups) ---
    {
      id: 0, zone: 1, name: "Normal PC #1", type: "pc",
      x: -2.4, z: -4.2, seatX: -2.4, seatZ: -3.05, rotY: 0, sitRotY: Math.PI,
      unlockCost: 0, basePartCost: 45, baseIncome: 50, basePlayTime: 35.0, minPlayTime: 15.0, color: 0x38bdf8
    },
    {
      id: 1, zone: 1, name: "Normal PC #2", type: "pc",
      x: 0.4, z: -4.2, seatX: 0.4, seatZ: -3.05, rotY: 0, sitRotY: Math.PI,
      unlockCost: 220, basePartCost: 85, baseIncome: 80, basePlayTime: 38.0, minPlayTime: 15.0, color: 0x38bdf8
    },
    {
      id: 2, zone: 1, name: "RGB Rig #1", type: "rgb",
      x: 3.2, z: -4.2, seatX: 3.2, seatZ: -3.05, rotY: 0, sitRotY: Math.PI,
      unlockCost: 750, basePartCost: 220, baseIncome: 160, basePlayTime: 42.0, minPlayTime: 16.0, color: 0xc084fc
    },
    {
      id: 3, zone: 1, name: "RGB Rig #2", type: "rgb",
      x: -3.9, z: -1.1, seatX: -2.75, seatZ: -1.1, rotY: Math.PI / 2, sitRotY: -Math.PI / 2,
      unlockCost: 1800, basePartCost: 450, baseIncome: 260, basePlayTime: 45.0, minPlayTime: 16.0, color: 0xa855f7
    },
    {
      id: 4, zone: 1, name: "PS5 Lounge #1", type: "ps5",
      x: -3.9, z: 1.55, seatX: -2.5, seatZ: 1.55, rotY: Math.PI / 2, sitRotY: -Math.PI / 2,
      unlockCost: 4500, basePartCost: 950, baseIncome: 480, basePlayTime: 50.0, minPlayTime: 18.0, color: 0x00e5ff
    },
    {
      id: 5, zone: 1, name: "VR Pro Booth #1", type: "vr",
      x: 2.7, z: -0.2, seatX: 2.7, seatZ: -0.2, rotY: 0, sitRotY: 0,
      unlockCost: 10000, basePartCost: 1900, baseIncome: 900, basePlayTime: 55.0, minPlayTime: 18.0, color: 0xff2e97
    },

    // --- ZONE 2 (Pro Streaming Wing - Right: 4 Setups) ---
    {
      id: 6, zone: 2, name: "Streamer Rig #1", type: "streamer",
      x: 6.9, z: -4.2, seatX: 6.9, seatZ: -3.05, rotY: 0, sitRotY: Math.PI,
      unlockCost: 22000, basePartCost: 3800, baseIncome: 1500, basePlayTime: 58.0, minPlayTime: 20.0, color: 0xff2e97
    },
    {
      id: 7, zone: 2, name: "Streamer Rig #2", type: "streamer",
      x: 9.8, z: -4.2, seatX: 9.8, seatZ: -3.05, rotY: 0, sitRotY: Math.PI,
      unlockCost: 42000, basePartCost: 6800, baseIncome: 2400, basePlayTime: 60.0, minPlayTime: 20.0, color: 0x00f0ff
    },
    {
      id: 8, zone: 2, name: "Racing Sim #1", type: "racing",
      x: 7.3, z: 0.6, seatX: 7.3, seatZ: 0.85, rotY: 0, sitRotY: Math.PI,
      unlockCost: 80000, basePartCost: 12500, baseIncome: 4200, basePlayTime: 65.0, minPlayTime: 22.0, color: 0xff4757
    },
    {
      id: 9, zone: 2, name: "Esports Pro Pod #1", type: "esports",
      x: 10.3, z: 1.5, seatX: 10.3, seatZ: 2.65, rotY: 0, sitRotY: Math.PI,
      unlockCost: 150000, basePartCost: 24000, baseIncome: 7500, basePlayTime: 70.0, minPlayTime: 22.0, color: 0xfacc15
    },

    // --- ZONE 3 (Mega Tournament Hall - Back-Left: 6 Setups) ---
    {
      id: 10, zone: 3, name: "RGB Rig #3", type: "rgb",
      x: -2.8, z: -11.9, seatX: -2.8, seatZ: -10.75, rotY: 0, sitRotY: Math.PI,
      unlockCost: 55000, basePartCost: 9000, baseIncome: 3100, basePlayTime: 55.0, minPlayTime: 18.0, color: 0x38bdf8
    },
    {
      id: 11, zone: 3, name: "Streamer Rig #3", type: "streamer",
      x: 0.3, z: -11.9, seatX: 0.3, seatZ: -10.75, rotY: 0, sitRotY: Math.PI,
      unlockCost: 95000, basePartCost: 15000, baseIncome: 4800, basePlayTime: 58.0, minPlayTime: 19.0, color: 0xff2e97
    },
    {
      id: 12, zone: 3, name: "Esports Pro Pod #2", type: "esports",
      x: 3.4, z: -11.9, seatX: 3.4, seatZ: -10.75, rotY: 0, sitRotY: Math.PI,
      unlockCost: 165000, basePartCost: 26000, baseIncome: 8200, basePlayTime: 62.0, minPlayTime: 20.0, color: 0xfacc15
    },
    {
      id: 13, zone: 3, name: "PS5 Lounge #2", type: "ps5",
      x: -3.9, z: -8.2, seatX: -2.5, seatZ: -8.2, rotY: Math.PI / 2, sitRotY: -Math.PI / 2,
      unlockCost: 75000, basePartCost: 12000, baseIncome: 3900, basePlayTime: 56.0, minPlayTime: 18.0, color: 0x00e5ff
    },
    {
      id: 14, zone: 3, name: "Racing Sim #2", type: "racing",
      x: 0.2, z: -8.2, seatX: 0.2, seatZ: -7.95, rotY: 0, sitRotY: Math.PI,
      unlockCost: 125000, basePartCost: 20000, baseIncome: 6200, basePlayTime: 62.0, minPlayTime: 20.0, color: 0xff4757
    },
    {
      id: 15, zone: 3, name: "VR Pro Booth #2", type: "vr",
      x: 3.2, z: -8.2, seatX: 3.2, seatZ: -8.2, rotY: 0, sitRotY: 0,
      unlockCost: 190000, basePartCost: 30000, baseIncome: 9500, basePlayTime: 65.0, minPlayTime: 21.0, color: 0xc084fc
    },

    // --- ZONE 4 (VIP Esports Stadium - Back-Right: 4 Ultra Setups) ---
    {
      id: 16, zone: 4, name: "Streamer Rig #4", type: "streamer",
      x: 6.9, z: -11.9, seatX: 6.9, seatZ: -10.75, rotY: 0, sitRotY: Math.PI,
      unlockCost: 240000, basePartCost: 38000, baseIncome: 12000, basePlayTime: 64.0, minPlayTime: 20.0, color: 0x00f0ff
    },
    {
      id: 17, zone: 4, name: "Esports Pro Pod #3", type: "esports",
      x: 10.1, z: -11.9, seatX: 10.1, seatZ: -10.75, rotY: 0, sitRotY: Math.PI,
      unlockCost: 340000, basePartCost: 52000, baseIncome: 16500, basePlayTime: 68.0, minPlayTime: 21.0, color: 0xfacc15
    },
    {
      id: 18, zone: 4, name: "Racing Sim #3", type: "racing",
      x: 6.9, z: -8.2, seatX: 6.9, seatZ: -7.95, rotY: 0, sitRotY: Math.PI,
      unlockCost: 460000, basePartCost: 70000, baseIncome: 22000, basePlayTime: 70.0, minPlayTime: 22.0, color: 0xff4757
    },
    {
      id: 19, zone: 4, name: "VR Arena Pro #3", type: "vr",
      x: 10.1, z: -8.1, seatX: 10.1, seatZ: -8.1, rotY: 0, sitRotY: 0,
      unlockCost: 620000, basePartCost: 95000, baseIncome: 30000, basePlayTime: 72.0, minPlayTime: 22.0, color: 0xff2e97
    }
  ],

  STAFF: [
    {
      id: "cashier",
      name: "Auto Cashier",
      desc: "Checks in gamers automatically before counter timer ends",
      baseCost: 350,
      maxLevel: 8
    },
    {
      id: "technician",
      name: "Cafe Technician",
      desc: "Automatically cools overheated setups across all 4 zones",
      baseCost: 750,
      maxLevel: 8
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
      maxLevel: 10
    },
    {
      id: "ac",
      name: "Split AC Cooling",
      desc: "+10% earnings per session + installs AC on wall",
      baseCost: 480,
      maxLevel: 12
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