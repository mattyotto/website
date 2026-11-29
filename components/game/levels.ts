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

function step(x: number, y: number, w: number, style: PlatformStyle): PlatformDef {
  return { x, y, w, h: 18, style };
}

const GAP = 36;

type Span = { x: number; y: number; w: number; style: PlatformStyle };

function layout(segs: { w: number; y?: number; style?: PlatformStyle }[]) {
  const platforms: PlatformDef[] = [];
  const spans: Span[] = [];
  let x = 0;
  segs.forEach((seg, i) => {
    const y = seg.y ?? GROUND_Y;
    const style = seg.style ?? "ground";
    platforms.push(style === "ground" ? ground(x, seg.w) : step(x, y, seg.w, style));
    spans.push({ x, y, w: seg.w, style });
    x += seg.w + (i === segs.length - 1 ? 0 : GAP);
  });
  const width = spans[spans.length - 1].x + spans[spans.length - 1].w;
  return { platforms, spans, width };
}

function obstacles(spans: Span[], kind: HazardDef["kind"], tint: string): HazardDef[] {
  const hazards: HazardDef[] = [];
  for (const span of spans) {
    if (span.style !== "ground") continue;
    const spots = span.w > 640 ? [0.42, 0.72] : span.w > 460 ? [0.58] : [];
    for (const t of spots) {
      hazards.push({
        x: Math.round(span.x + span.w * t),
        y: span.y - 16,
        w: 18,
        h: 16,
        kind,
        tint,
      });
    }
  }
  for (let i = 0; i < spans.length - 1; i++) {
    const gapStart = spans[i].x + spans[i].w;
    const gapW = spans[i + 1].x - gapStart;
    hazards.push(spike(gapStart + 6, Math.max(16, gapW - 12), tint));
  }
  return hazards;
}

function coins(spans: Span[], hazards: HazardDef[], kind: PickupKind): PickupDef[] {
  const pickups: PickupDef[] = [];
  for (const span of spans) {
    const count = Math.max(1, Math.round(span.w / 240));
    for (let i = 1; i <= count; i++) {
      let x = Math.round(span.x + (span.w * i) / (count + 1));
      const crowded = hazards.some((h) => h.kind !== "spike" && Math.abs(h.x - x) < 36 && Math.abs(h.y + 16 - span.y) < 8);
      if (crowded) x -= 52;
      if (x > span.x + 24 && x < span.x + span.w - 24) pickups.push(item(x, span.y, kind));
    }
  }
  return pickups;
}

function marks(spans: Span[]) {
  return spans.filter((s) => s.style === "ground" && s.x > 40).map((s) => s.x + 90);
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

const spawn = { x: 36, y: GROUND_Y - PLAYER_H };

const accentureRun = layout([
  { w: 780 },
  { w: 520 },
  { w: 200, y: 150, style: "glass" },
  { w: 190, y: 124, style: "glass" },
  { w: 200, y: 150, style: "glass" },
  { w: 760 },
  { w: 500 },
  { w: 220, y: 148, style: "glass" },
  { w: 820 },
]);
const accentureHazards = obstacles(accentureRun.spans, "chevron", "#C4B5FD");

const pinterestRun = layout([
  { w: 800 },
  { w: 540 },
  { w: 210, y: 150, style: "board" },
  { w: 200, y: 124, style: "board" },
  { w: 210, y: 150, style: "board" },
  { w: 840 },
  { w: 230, y: 148, style: "board" },
  { w: 800 },
]);
const pinterestHazards = obstacles(pinterestRun.spans, "pin", "#E11D38");

const canvaRun = layout([
  { w: 760 },
  { w: 520 },
  { w: 210, y: 150, style: "card" },
  { w: 200, y: 124, style: "swatch" },
  { w: 210, y: 150, style: "card" },
  { w: 820 },
  { w: 220, y: 148, style: "swatch" },
  { w: 200, y: 152, style: "card" },
  { w: 780 },
]);
const canvaHazards = obstacles(canvaRun.spans, "shape", "#22D3EE");

export const LEVELS: LevelDef[] = [
  {
    id: "accenture",
    company: "Accenture",
    role: "Technology Consultant",
    period: "2021 to 2023",
    blurb: "Glass towers, decks, and chevrons.",
    width: accentureRun.width,
    spawn,
    goal: door(accentureRun.spans[accentureRun.spans.length - 1].x + accentureRun.spans[accentureRun.spans.length - 1].w - 170),
    checkpoints: marks(accentureRun.spans),
    platforms: accentureRun.platforms,
    hazards: accentureHazards,
    pickups: coins(accentureRun.spans, accentureHazards, "slide"),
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
    width: pinterestRun.width,
    spawn,
    goal: door(pinterestRun.spans[pinterestRun.spans.length - 1].x + pinterestRun.spans[pinterestRun.spans.length - 1].w - 170),
    checkpoints: marks(pinterestRun.spans),
    platforms: pinterestRun.platforms,
    hazards: pinterestHazards,
    pickups: coins(pinterestRun.spans, pinterestHazards, "pin"),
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
    width: canvaRun.width,
    spawn,
    goal: door(canvaRun.spans[canvaRun.spans.length - 1].x + canvaRun.spans[canvaRun.spans.length - 1].w - 170),
    checkpoints: marks(canvaRun.spans),
    platforms: canvaRun.platforms,
    hazards: canvaHazards,
    pickups: coins(canvaRun.spans, canvaHazards, "swatch"),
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
