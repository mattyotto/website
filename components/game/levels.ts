import type { HazardDef, LevelDef, PickupDef, PickupKind, PlatformDef, PlatformStyle, Theme } from "./types";
import { GROUND_Y, MAX_JUMP_GAP, MAX_JUMP_UP, PLAYER_H, RUN_SPEED } from "./types";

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

const GAP = 42;

type Span = { x: number; y: number; w: number; style: PlatformStyle };

function layout(segs: { w: number; rise?: number; style?: PlatformStyle }[]) {
  const platforms: PlatformDef[] = [];
  const spans: Span[] = [];
  let x = 0;
  segs.forEach((seg, i) => {
    const y = GROUND_Y - (seg.rise ?? 0);
    const style = seg.style ?? "ground";
    platforms.push(style === "ground" ? ground(x, seg.w) : step(x, y, seg.w, style));
    spans.push({ x, y, w: seg.w, style });
    x += seg.w + (i === segs.length - 1 ? 0 : GAP);
  });
  const width = spans[spans.length - 1].x + spans[spans.length - 1].w;
  return { platforms, spans, width };
}

const SPAWN_X = 36;
/** A few seconds of clear ground before the first hazard. */
const SAFE_X = SPAWN_X + RUN_SPEED * 3;
/** Solid ground past the flag, with nothing else on it. */
const CLEAR_AFTER = 220;

function goalXOf(spans: Span[]) {
  const last = spans[spans.length - 1];
  return last.x + last.w - CLEAR_AFTER;
}

function obstacles(spans: Span[], tint: string): HazardDef[] {
  const hazards: HazardDef[] = [];
  const last = spans[spans.length - 1];
  const goalX = goalXOf(spans);
  spans.forEach((span, index) => {
    if (index === 0 || span.w < 90) return;
    const x = span === last ? goalX - 72 : span.x + 64;
    if (x < SAFE_X || x + 24 > goalX - 28) return;
    if (x + 24 > span.x + span.w - 8) return;
    hazards.push({ x, y: span.y - 12, w: 24, h: 12, kind: "spike", tint });
  });
  for (let i = 0; i < spans.length - 1; i++) {
    const gapStart = spans[i].x + spans[i].w;
    const gapW = spans[i + 1].x - gapStart;
    if (gapStart < SAFE_X || gapStart >= goalX) continue;
    hazards.push({
      x: gapStart + 4,
      y: GROUND_Y - 8,
      w: Math.max(16, gapW - 8),
      h: 14,
      kind: "spike",
      tint,
    });
  }
  return hazards;
}

function coins(spans: Span[], hazards: HazardDef[], kind: PickupKind): PickupDef[] {
  const pickups: PickupDef[] = [];
  const goalX = goalXOf(spans);
  for (const span of spans) {
    const count = Math.max(1, Math.round(span.w / 220));
    for (let i = 1; i <= count; i++) {
      let x = Math.round(span.x + (span.w * i) / (count + 1));
      const crowded = hazards.some((h) => Math.abs(h.x + h.w / 2 - x) < 30 && Math.abs(h.y + h.h - span.y) < 22);
      if (crowded) x -= 44;
      if (x > span.x + 28 && x < span.x + span.w - 28 && x < goalX - 36) pickups.push(item(x, span.y, kind));
    }
  }
  return pickups;
}

function marks(spans: Span[]) {
  return spans.filter((s) => s.style === "ground" && s.x > 40).map((s) => s.x + 90);
}

function item(x: number, surface: number, kind: PickupKind): PickupDef {
  return { x, y: surface - 22, kind };
}

function door(x: number) {
  return { x, y: GROUND_Y - 52, w: 28, h: 52 };
}

const spawn = { x: 36, y: GROUND_Y - PLAYER_H };

const accentureRun = layout([
  { w: 680 },
  { w: 220 },
  { w: 150, rise: 22, style: "glass" },
  { w: 400 },
]);
const accentureHazards = obstacles(accentureRun.spans, "#C4B5FD");

const pinterestRun = layout([
  { w: 680 },
  { w: 200, rise: 24, style: "board" },
  { w: 210 },
  { w: 400 },
]);
const pinterestHazards = obstacles(pinterestRun.spans, "#FF5A6A");

const canvaRun = layout([
  { w: 680 },
  { w: 160, rise: 22, style: "card" },
  { w: 150, rise: 24, style: "swatch" },
  { w: 400 },
]);
const canvaHazards = obstacles(canvaRun.spans, "#22D3EE");

export const LEVELS: LevelDef[] = [
  {
    id: "accenture",
    company: "Accenture",
    role: "Technology Consultant",
    period: "2021 to 2023",
    blurb: "Glass towers, decks, and chevrons.",
    width: accentureRun.width,
    spawn,
    goal: door(goalXOf(accentureRun.spans)),
    checkpoints: marks(accentureRun.spans),
    platforms: accentureRun.platforms,
    hazards: accentureHazards,
    pickups: coins(accentureRun.spans, accentureHazards, "accenture"),
    skills: [
      { id: "soft", name: "Soft skills", lines: ["Soft", "skills"] },
      { id: "strategy", name: "Technology strategy", lines: ["Technology", "strategy"] },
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
    goal: door(goalXOf(pinterestRun.spans)),
    checkpoints: marks(pinterestRun.spans),
    platforms: pinterestRun.platforms,
    hazards: pinterestHazards,
    pickups: coins(pinterestRun.spans, pinterestHazards, "pinterest"),
    skills: [
      { id: "gtm", name: "Go-to-market", lines: ["Go-to", "market"] },
      { id: "training", name: "Training", lines: ["Training"] },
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
    goal: door(goalXOf(canvaRun.spans)),
    checkpoints: marks(canvaRun.spans),
    platforms: canvaRun.platforms,
    hazards: canvaHazards,
    pickups: coins(canvaRun.spans, canvaHazards, "canva"),
    skills: [
      { id: "apis", name: "APIs", lines: ["APIs"] },
      { id: "ai", name: "AI prototyping", lines: ["AI", "prototyping"] },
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
      if (hz.kind !== "spike") throw new Error(`${level.id} hazard is not a spike`);
      if (hz.x < SAFE_X) throw new Error(`${level.id} hazard at ${hz.x} is inside the run-up`);
      if (hz.x + hz.w > level.goal.x - 16) throw new Error(`${level.id} hazard reaches the finish`);
    }

    const tail = level.platforms.find((p) => p.x <= level.goal.x && p.x + p.w >= level.goal.x + CLEAR_AFTER - 1);
    if (!tail) throw new Error(`${level.id} finish has no clear ground after it`);
    const grounds = level.platforms.filter((p) => p.style === "ground").sort((a, b) => a.x - b.x);
    for (let i = 0; i < grounds.length - 1; i++) {
      const gap = grounds[i].x + grounds[i].w;
      if (gap >= level.goal.x - 2) throw new Error(`${level.id} has a pit after the finish`);
    }

    if (level.width < level.goal.x + CLEAR_AFTER) throw new Error(`${level.id} is shorter than its goal`);
  }
}

validate(LEVELS);
