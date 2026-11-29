import type { HazardDef, LevelDef, PickupDef, PickupKind, PlatformDef, PlatformStyle, Theme } from "./types";
import { GROUND_Y, MAX_JUMP_GAP, MAX_JUMP_UP, PLAYER_H } from "./types";

const accenture: Theme = {
  id: "accenture",
  skyTop: "#140C28",
  skyBot: "#6A4496",
  stars: true,
  floorA: "#2A1848",
  floorB: "#3A2260",
  floorLine: "#7A64B0",
  pit: "#0C0616",
  accent: "#C4B5FD",
  accent2: "#F0D48A",
  doorFrame: "#E9D5FF",
  doorGlow: "#A78BFA",
  groundTop: "#5C3D92",
  groundFront: "#3A2268",
  groundSide: "#2A1848",
  groundSpeck: "#8B6CC4",
  stepTop: "#E4D8FF",
  stepFront: "#7A5CB0",
  stepSide: "#4E3880",
  scenery: "towers",
};

const pinterest: Theme = {
  id: "pinterest",
  skyTop: "#4A1020",
  skyBot: "#E07A86",
  stars: false,
  floorA: "#6E2432",
  floorB: "#8A3144",
  floorLine: "#F0B0B6",
  pit: "#1A060C",
  accent: "#FF4D5E",
  accent2: "#FFE8C2",
  doorFrame: "#FFD6DC",
  doorGlow: "#FF3355",
  groundTop: "#C48955",
  groundFront: "#8A5428",
  groundSide: "#5C3818",
  groundSpeck: "#E2B07A",
  stepTop: "#FFF3EE",
  stepFront: "#E7B0B4",
  stepSide: "#C47A84",
  scenery: "boards",
};

const canva: Theme = {
  id: "canva",
  skyTop: "#0C6E78",
  skyBot: "#5B2D8E",
  stars: false,
  floorA: "#12343E",
  floorB: "#1C2754",
  floorLine: "#3DCFC8",
  pit: "#07060F",
  accent: "#22D3EE",
  accent2: "#D6C7FF",
  doorFrame: "#F4F0FF",
  doorGlow: "#22D3EE",
  groundTop: "#F4F1EA",
  groundFront: "#C9C3D8",
  groundSide: "#8E88A4",
  groundSpeck: "#D5D0E6",
  stepTop: "#FFFFFF",
  stepFront: "#E4E0F2",
  stepSide: "#B7B0CC",
  scenery: "studio",
};

function ground(x: number, w: number): PlatformDef {
  return { x, y: GROUND_Y, w, h: 64, style: "ground" };
}

function step(x: number, y: number, w: number, style: PlatformStyle, bob = false): PlatformDef {
  return {
    x,
    y,
    w,
    h: 18,
    style,
    mover: bob ? { axis: "y", range: 6, speed: 12, phase: 0.3 } : undefined,
  };
}

function spike(x: number, w: number, tint: string): HazardDef {
  return { x, y: GROUND_Y + 6, w, h: 14, kind: "spike", tint };
}

function item(x: number, surface: number, kind: PickupKind): PickupDef {
  return { x, y: surface - 18, kind };
}

function door(x: number) {
  return { x, y: GROUND_Y - 52, w: 28, h: 52 };
}

const spawn = { x: 40, y: GROUND_Y - PLAYER_H };

export const LEVELS: LevelDef[] = [
  {
    id: "accenture",
    company: "Accenture",
    role: "Technology Consultant",
    period: "2021 to 2023",
    blurb: "Glass towers, decks, and chevrons.",
    width: 3160,
    spawn,
    goal: door(2980),
    checkpoints: [700, 1680, 2720],
    platforms: [
      ground(0, 520),
      ground(584, 430),
      step(1054, 138, 130, "glass"),
      step(1224, 100, 120, "glass"),
      step(1384, 140, 120, "glass"),
      ground(1564, 520),
      step(2148, 146, 120, "glass", true),
      step(2328, 108, 110, "glass"),
      step(2478, 146, 110, "glass"),
      ground(2638, 522),
    ],
    hazards: [
      { x: 200, y: GROUND_Y - 16, w: 18, h: 16, kind: "chevron", patrol: { axis: "x", range: 170, speed: 50, phase: 0 } },
      spike(528, 48, "#C4B5FD"),
      { x: 1680, y: GROUND_Y - 16, w: 18, h: 16, kind: "chevron", patrol: { axis: "x", range: 200, speed: 44, phase: 0.4 } },
      spike(2092, 48, "#C4B5FD"),
      { x: 2740, y: GROUND_Y - 16, w: 18, h: 16, kind: "chevron", patrol: { axis: "x", range: 120, speed: 42, phase: 0.2 } },
    ],
    pickups: [
      item(150, GROUND_Y, "slide"),
      item(380, GROUND_Y, "slide"),
      item(700, GROUND_Y, "slide"),
      item(900, GROUND_Y, "slide"),
      item(1090, 138, "slide"),
      item(1260, 100, "slide"),
      item(1420, 140, "slide"),
      item(1760, GROUND_Y, "slide"),
      item(2200, 146, "slide"),
      item(2360, 108, "slide"),
      item(2860, GROUND_Y, "slide"),
    ],
    skills: [
      {
        id: "transform",
        name: "Transformation",
        tag: "Xform",
        detail: "Business transformation for large tech firms",
      },
      {
        id: "delivery",
        name: "Scaled delivery",
        tag: "Delivery",
        detail: "KYC remediation across 500k+ records",
      },
    ],
    theme: accenture,
  },
  {
    id: "pinterest",
    company: "Pinterest",
    role: "Senior Product Manager",
    period: "2023 to 2025",
    blurb: "Boards, pins, and a saved idea.",
    width: 2920,
    spawn,
    goal: door(2740),
    checkpoints: [760, 1700, 2480],
    platforms: [
      ground(0, 560),
      ground(624, 480),
      step(760, 128, 110, "board"),
      step(1148, 136, 140, "board"),
      step(1332, 98, 120, "board"),
      ground(1516, 640),
      step(2218, 138, 130, "board", true),
      ground(2410, 510),
    ],
    hazards: [
      { x: 300, y: GROUND_Y - 18, w: 14, h: 18, kind: "pin", patrol: { axis: "y", range: 44, speed: 30, phase: 1.5 } },
      spike(568, 48, "#E11D38"),
      { x: 1720, y: GROUND_Y - 18, w: 14, h: 18, kind: "pin", patrol: { axis: "y", range: 44, speed: 34, phase: 0.2 } },
      { x: 1960, y: GROUND_Y - 18, w: 14, h: 18, kind: "pin", patrol: { axis: "y", range: 40, speed: 28, phase: 1.7 } },
      spike(2164, 46, "#E11D38"),
    ],
    pickups: [
      item(160, GROUND_Y, "pin"),
      item(460, GROUND_Y, "pin"),
      item(790, 128, "pin"),
      item(860, GROUND_Y, "pin"),
      item(1188, 136, "pin"),
      item(1370, 98, "pin"),
      item(1640, GROUND_Y, "pin"),
      item(2100, GROUND_Y, "pin"),
      item(2260, 138, "pin"),
      item(2600, GROUND_Y, "pin"),
    ],
    skills: [
      {
        id: "sales",
        name: "SMB sales",
        tag: "Sales",
        detail: "Managed $30M in SMB sales and beat quota 3x",
      },
      {
        id: "ai",
        name: "AI automation",
        tag: "AI flow",
        detail: "AI email flow with a +10% reply rate",
      },
    ],
    theme: pinterest,
  },
  {
    id: "canva",
    company: "Canva",
    role: "Product Manager",
    period: "2025 to present",
    blurb: "Shapes, type, and a palette.",
    width: 3210,
    spawn,
    goal: door(3020),
    checkpoints: [700, 1760, 2780],
    platforms: [
      ground(0, 500),
      ground(564, 420),
      step(1036, 136, 130, "card"),
      step(1220, 96, 120, "swatch"),
      step(1394, 136, 120, "card"),
      ground(1578, 560),
      step(2200, 144, 110, "card", true),
      step(2372, 104, 120, "swatch"),
      step(2552, 140, 110, "card"),
      ground(2724, 486),
    ],
    hazards: [
      { x: 210, y: GROUND_Y - 18, w: 18, h: 18, kind: "shape", tint: "#22D3EE", patrol: { axis: "x", range: 150, speed: 46, phase: 0 } },
      spike(508, 48, "#7A3FE4"),
      { x: 1720, y: GROUND_Y - 18, w: 18, h: 18, kind: "shape", tint: "#C084FC", patrol: { axis: "x", range: 170, speed: 40, phase: 0.5 } },
      spike(2146, 46, "#14C4C8"),
      { x: 2840, y: GROUND_Y - 18, w: 18, h: 18, kind: "shape", tint: "#FFB703", patrol: { axis: "x", range: 90, speed: 36, phase: 0.3 } },
    ],
    pickups: [
      item(140, GROUND_Y, "swatch"),
      item(400, GROUND_Y, "swatch"),
      item(700, GROUND_Y, "swatch"),
      item(1080, 136, "swatch"),
      item(1260, 96, "swatch"),
      item(1430, 136, "swatch"),
      item(1760, GROUND_Y, "swatch"),
      item(2040, GROUND_Y, "swatch"),
      item(2410, 104, "swatch"),
      item(2590, 140, "swatch"),
      item(2900, GROUND_Y, "swatch"),
    ],
    skills: [
      {
        id: "sdk",
        name: "SDK and APIs",
        tag: "SDK",
        detail: "APIs for the SDK and third party integrations",
      },
      {
        id: "apps",
        name: "Premium apps",
        tag: "Apps",
        detail: "Premium Apps program and the marketplace",
      },
    ],
    theme: canva,
  },
];

function canReach(a: PlatformDef, b: PlatformDef): boolean {
  if (b.x + b.w < a.x + 8) return false;
  const gap = b.x - (a.x + a.w);
  const climb = a.y - b.y;
  if (climb > MAX_JUMP_UP) return false;
  return gap <= MAX_JUMP_GAP;
}

function validate(levels: LevelDef[]) {
  for (const level of levels) {
    const start = level.platforms.filter(
      (p) =>
        level.spawn.x + 2 >= p.x &&
        level.spawn.x + 2 <= p.x + p.w &&
        Math.abs(p.y - (level.spawn.y + PLAYER_H)) < 2,
    );
    if (!start.length) throw new Error(`${level.id} spawn is not on a platform`);

    const seen = new Set<PlatformDef>(start);
    const queue = [...start];
    while (queue.length) {
      const current = queue.pop()!;
      for (const next of level.platforms) {
        if (seen.has(next)) continue;
        if (!canReach(current, next)) continue;
        seen.add(next);
        queue.push(next);
      }
    }
    if (seen.size !== level.platforms.length) {
      const missing = level.platforms.filter((p) => !seen.has(p)).map((p) => `${p.x},${p.y}`);
      throw new Error(`${level.id} has unreachable platforms: ${missing.join(" | ")}`);
    }

    const goalX = level.goal.x + 8;
    const goalStand = level.platforms.find(
      (p) => goalX >= p.x && goalX <= p.x + p.w && Math.abs(p.y - (level.goal.y + level.goal.h)) < 2,
    );
    if (!goalStand) throw new Error(`${level.id} goal is not standing on a platform`);

    for (const hz of level.hazards) {
      if (hz.patrol?.axis !== "x") continue;
      const x0 = hz.x;
      const x1 = hz.x + hz.patrol.range + hz.w;
      const foot = hz.y + hz.h;
      const supported = level.platforms.some((p) => Math.abs(p.y - foot) < 3 && p.x <= x0 + 1 && p.x + p.w >= x1 - 1);
      if (!supported) throw new Error(`${level.id} ${hz.kind} patrol walks off a platform (${x0}-${x1})`);
    }

    if (level.width < level.goal.x + 80) throw new Error(`${level.id} is shorter than its goal`);
  }
}

validate(LEVELS);
