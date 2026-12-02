import { drawCoinMark } from "./logos";
import type { HazardKind, PickupKind, Pose } from "./types";

const PAL = {
  hair: "#E08938",
  hairHi: "#F6C16A",
  hairLo: "#A85A20",
  brow: "#6A3E28",
  skin: "#F2A56C",
  skinLo: "#D48450",
  blush: "#E88870",
  eyeW: "#F7FBFF",
  eye: "#2E7FD6",
  jacket: "#E7A43A",
  jacketLo: "#C07E22",
  jacketHi: "#F6CC74",
  shirt: "#F7F4EE",
  pants: "#3A322C",
  shoe: "#221C18",
  sole: "#E8E0D4",
  ring: "#D5DEE8",
  mouth: "#C46558",
  teeth: "#FFF8F4",
  outline: "#24160F",
};

const SW = 36;
const SH = 48;

type Px = (x: number, y: number, c: string) => void;

function rect(px: Px, x: number, y: number, w: number, h: number, c: string) {
  for (let yy = 0; yy < h; yy++) {
    for (let xx = 0; xx < w; xx++) px(x + xx, y + yy, c);
  }
}

function disk(px: Px, cx: number, cy: number, r: number, c: string) {
  const r2 = r * r + 0.2;
  for (let y = -r; y <= r; y++) {
    for (let x = -r; x <= r; x++) {
      if (x * x + y * y <= r2) px(cx + x, cy + y, c);
    }
  }
}

type Limb = { x: number; y: number; w: number; h: number };

function limbs(pose: Pose, frame: number): { arms: Limb[]; legs: Limb[]; raised: boolean } {
  if (pose === "jump") {
    return {
      raised: true,
      arms: [
        { x: 7, y: 18, w: 4, h: 7 },
        { x: 25, y: 18, w: 4, h: 7 },
      ],
      legs: [
        { x: 13, y: 32, w: 5, h: 6 },
        { x: 19, y: 32, w: 5, h: 6 },
      ],
    };
  }
  if (pose === "fall") {
    return {
      raised: true,
      arms: [
        { x: 8, y: 20, w: 4, h: 7 },
        { x: 24, y: 22, w: 4, h: 7 },
      ],
      legs: [
        { x: 12, y: 33, w: 5, h: 8 },
        { x: 20, y: 33, w: 5, h: 8 },
      ],
    };
  }
  if (pose === "win") {
    return {
      raised: true,
      arms: [
        { x: 5, y: 16, w: 4, h: 8 },
        { x: 27, y: 16, w: 4, h: 8 },
      ],
      legs: [
        { x: 13, y: 33, w: 5, h: 8 },
        { x: 19, y: 33, w: 5, h: 8 },
      ],
    };
  }
  if (pose === "run") {
    const sets: { arms: Limb[]; legs: Limb[] }[] = [
      {
        arms: [
          { x: 7, y: 23, w: 4, h: 7 },
          { x: 25, y: 27, w: 4, h: 6 },
        ],
        legs: [
          { x: 12, y: 33, w: 5, h: 8 },
          { x: 20, y: 32, w: 5, h: 6 },
        ],
      },
      {
        arms: [
          { x: 8, y: 25, w: 4, h: 7 },
          { x: 24, y: 25, w: 4, h: 7 },
        ],
        legs: [
          { x: 14, y: 33, w: 4, h: 8 },
          { x: 19, y: 33, w: 4, h: 8 },
        ],
      },
      {
        arms: [
          { x: 7, y: 27, w: 4, h: 6 },
          { x: 25, y: 23, w: 4, h: 7 },
        ],
        legs: [
          { x: 12, y: 32, w: 5, h: 6 },
          { x: 20, y: 33, w: 5, h: 8 },
        ],
      },
      {
        arms: [
          { x: 8, y: 24, w: 4, h: 7 },
          { x: 24, y: 26, w: 4, h: 6 },
        ],
        legs: [
          { x: 13, y: 33, w: 5, h: 7 },
          { x: 19, y: 33, w: 5, h: 8 },
        ],
      },
    ];
    return { ...sets[frame % 4], raised: false };
  }
  return {
    raised: false,
    arms: [
      { x: 8, y: 25, w: 4, h: 7 },
      { x: 24, y: 25, w: 4, h: 7 },
    ],
    legs: [
      { x: 13, y: 33, w: 5, h: 8 },
      { x: 19, y: 33, w: 5, h: 8 },
    ],
  };
}

function drawBody(px: Px, pose: Pose, frame: number, blink: boolean) {
  const { arms, legs, raised } = limbs(pose, frame);

  arms.forEach((arm, i) => {
    const front = i === 1;
    rect(px, arm.x, arm.y, arm.w, arm.h, front ? PAL.jacket : PAL.jacketLo);
    if (raised) rect(px, arm.x, arm.y, arm.w, 2, PAL.skin);
    else rect(px, arm.x, arm.y + arm.h - 2, arm.w, 2, PAL.skin);
  });

  legs.forEach((leg) => {
    rect(px, leg.x, leg.y, leg.w, leg.h - 3, PAL.pants);
    rect(px, leg.x, leg.y + leg.h - 3, leg.w, 2, PAL.shoe);
    rect(px, leg.x - 1, leg.y + leg.h - 1, leg.w + 1, 2, PAL.sole);
  });

  rect(px, 12, 24, 14, 10, PAL.jacket);
  rect(px, 12, 24, 14, 2, PAL.jacketHi);
  rect(px, 23, 26, 3, 7, PAL.jacketLo);
  rect(px, 17, 26, 6, 6, PAL.shirt);
  rect(px, 16, 22, 5, 3, PAL.skin);

  disk(px, 14, 13, 8, PAL.hair);
  disk(px, 8, 12, 5, PAL.hair);
  disk(px, 18, 8, 5, PAL.hairHi);
  disk(px, 11, 7, 4, PAL.hair);
  disk(px, 6, 10, 3, PAL.hairLo);
  disk(px, 20, 12, 3, PAL.hairLo);

  disk(px, 18, 16, 6, PAL.skin);
  disk(px, 12, 17, 2, PAL.skin);

  disk(px, 10, 6, 2, PAL.hairHi);
  disk(px, 16, 5, 2, PAL.hair);
  disk(px, 22, 8, 2, PAL.hairHi);
  disk(px, 7, 9, 2, PAL.hairLo);

  px(9, 16, PAL.ring);
  px(8, 17, PAL.ring);
  px(9, 18, PAL.ring);
  px(10, 17, PAL.ring);

  rect(px, 18, 13, 5, 1, PAL.brow);
  if (blink) {
    rect(px, 19, 15, 4, 1, PAL.brow);
  } else {
    rect(px, 19, 14, 3, 2, PAL.eyeW);
    rect(px, 20, 15, 2, 2, PAL.eye);
    px(20, 14, PAL.eyeW);
  }

  px(23, 16, PAL.skinLo);
  px(24, 16, PAL.skinLo);
  px(23, 17, PAL.skin);

  px(18, 18, PAL.blush);
  px(19, 19, PAL.mouth);
  px(20, 19, PAL.teeth);
  px(21, 19, PAL.teeth);
  px(22, 19, PAL.mouth);
  px(20, 20, PAL.mouth);
  px(21, 20, PAL.mouth);

  for (const [x, y] of [
    [16, 20],
    [17, 21],
    [18, 21],
    [19, 21],
    [20, 21],
    [21, 21],
    [22, 20],
  ] as const) {
    px(x, y, PAL.skinLo);
  }
}

function outline(grid: (string | null)[][]) {
  const h = grid.length;
  const w = grid[0].length;
  const marks: [number, number][] = [];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (grid[y][x]) continue;
      let touch = false;
      for (let dy = -1; dy <= 1 && !touch; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (!dx && !dy) continue;
          const ny = y + dy;
          const nx = x + dx;
          if (ny >= 0 && nx >= 0 && ny < h && nx < w && grid[ny][nx]) touch = true;
        }
      }
      if (touch) marks.push([x, y]);
    }
  }
  for (const [x, y] of marks) grid[y][x] = PAL.outline;
}

export type SpriteFrame = {
  canvas: HTMLCanvasElement;
  foot: number;
};

function bake(pose: Pose, frame: number, blink: boolean): SpriteFrame {
  const grid: (string | null)[][] = Array.from({ length: SH }, () => Array(SW).fill(null));
  const px: Px = (x, y, c) => {
    if (x >= 0 && y >= 0 && x < SW && y < SH) grid[y][x] = c;
  };
  drawBody(px, pose, frame, blink);
  outline(grid);

  const canvas = document.createElement("canvas");
  canvas.width = SW;
  canvas.height = SH;
  const ctx = canvas.getContext("2d");
  if (!ctx) return { canvas, foot: SH - 2 };
  const img = ctx.createImageData(SW, SH);
  let foot = 0;
  for (let y = 0; y < SH; y++) {
    for (let x = 0; x < SW; x++) {
      const col = grid[y][x];
      if (!col) continue;
      foot = Math.max(foot, y);
      const n = Number.parseInt(col.slice(1), 16);
      const i = (y * SW + x) * 4;
      img.data[i] = (n >> 16) & 255;
      img.data[i + 1] = (n >> 8) & 255;
      img.data[i + 2] = n & 255;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return { canvas, foot };
}

export type SpriteBook = {
  idle: SpriteFrame;
  blink: SpriteFrame;
  run: SpriteFrame[];
  jump: SpriteFrame;
  fall: SpriteFrame;
  win: SpriteFrame;
};

let book: SpriteBook | null = null;

export function getSprites(): SpriteBook {
  if (!book) {
    book = {
      idle: bake("idle", 0, false),
      blink: bake("idle", 0, true),
      run: [0, 1, 2, 3].map((frame) => bake("run", frame, false)),
      jump: bake("jump", 0, false),
      fall: bake("fall", 0, false),
      win: bake("win", 0, false),
    };
  }
  return book;
}

/** Standing sole row. Every pose shares this anchor so a jump tucks the legs up. */
const FOOT_LINE = 41;

export function drawMatty(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  yBottom: number,
  pose: Pose,
  frame: number,
  facing: 1 | -1,
  blink: boolean,
) {
  const sprites = getSprites();
  let sprite = sprites.idle;
  if (blink && pose === "idle") sprite = sprites.blink;
  else if (pose === "run") sprite = sprites.run[frame % 4];
  else if (pose === "jump") sprite = sprites.jump;
  else if (pose === "fall") sprite = sprites.fall;
  else if (pose === "win") sprite = sprites.win;

  const left = Math.round(centerX - SW / 2);
  const top = Math.round(yBottom - FOOT_LINE);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (facing < 0) {
    ctx.translate(left + SW, top);
    ctx.scale(-1, 1);
    ctx.drawImage(sprite.canvas, 0, 0);
  } else {
    ctx.drawImage(sprite.canvas, left, top);
  }
  ctx.restore();
}

export function drawSkillIcon(ctx: CanvasRenderingContext2D, id: string, x: number, y: number) {
  if (id === "soft") {
    ctx.fillStyle = "#F6C56B";
    ctx.fillRect(x + 1, y + 1, 2, 2);
    ctx.fillRect(x + 1, y + 4, 2, 4);
    ctx.fillStyle = "#F4F0FF";
    ctx.fillRect(x + 7, y + 1, 2, 2);
    ctx.fillRect(x + 7, y + 4, 2, 4);
    ctx.fillStyle = "#F6A5B8";
    ctx.fillRect(x + 3, y + 5, 4, 2);
    return;
  }
  if (id === "strategy") {
    ctx.fillStyle = "#C4B5FD";
    ctx.fillRect(x + 1, y + 1, 8, 1);
    ctx.fillRect(x + 1, y + 8, 8, 1);
    ctx.fillRect(x + 1, y + 1, 1, 8);
    ctx.fillRect(x + 8, y + 1, 1, 8);
    ctx.fillRect(x + 3, y + 3, 4, 4);
    ctx.fillStyle = "#F6C56B";
    ctx.fillRect(x + 4, y + 4, 2, 2);
    return;
  }
  if (id === "gtm") {
    ctx.fillStyle = "#FF5A6A";
    ctx.fillRect(x, y + 1, 10, 2);
    ctx.fillRect(x, y + 1, 2, 2);
    ctx.fillRect(x + 4, y + 1, 2, 2);
    ctx.fillRect(x + 8, y + 1, 2, 2);
    ctx.fillStyle = "#F6F1E6";
    ctx.fillRect(x + 1, y + 3, 8, 6);
    ctx.fillStyle = "#1A1208";
    ctx.fillRect(x + 3, y + 5, 4, 4);
    return;
  }
  if (id === "training") {
    ctx.fillStyle = "#F6C56B";
    ctx.fillRect(x + 1, y + 3, 8, 2);
    ctx.fillRect(x + 4, y + 1, 2, 2);
    ctx.fillRect(x + 2, y + 5, 1, 3);
    ctx.fillRect(x + 7, y + 5, 1, 3);
    ctx.fillStyle = "#E23B4A";
    ctx.fillRect(x + 8, y + 4, 2, 2);
    return;
  }
  if (id === "apis") {
    ctx.fillStyle = "#22D3EE";
    ctx.fillRect(x + 2, y, 2, 1);
    ctx.fillRect(x + 1, y + 1, 2, 2);
    ctx.fillRect(x, y + 3, 2, 3);
    ctx.fillRect(x + 1, y + 6, 2, 2);
    ctx.fillRect(x + 2, y + 8, 2, 1);
    ctx.fillRect(x + 6, y, 2, 1);
    ctx.fillRect(x + 7, y + 1, 2, 2);
    ctx.fillRect(x + 8, y + 3, 2, 3);
    ctx.fillRect(x + 7, y + 6, 2, 2);
    ctx.fillRect(x + 6, y + 8, 2, 1);
    return;
  }
  ctx.fillStyle = "#00A3FF";
  ctx.fillRect(x + 1, y + 4, 4, 4);
  ctx.fillStyle = "#F6C56B";
  ctx.fillRect(x + 6, y + 1, 2, 2);
  ctx.fillRect(x + 5, y + 2, 1, 1);
  ctx.fillRect(x + 8, y + 2, 1, 1);
  ctx.fillRect(x + 6, y + 3, 2, 1);
  ctx.fillRect(x + 7, y + 6, 2, 2);
  ctx.fillRect(x + 6, y + 7, 1, 1);
  ctx.fillRect(x + 9, y + 7, 1, 1);
}

function fillDisk(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string) {
  ctx.fillStyle = color;
  for (let y = -r; y <= r; y++) {
    const span = Math.floor(Math.sqrt(Math.max(0, r * r - y * y)));
    ctx.fillRect(cx - span, cy + y, span * 2 + 1, 1);
  }
}

function spikeTri(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  for (let row = 0; row < h; row++) {
    const tw = Math.max(1, Math.round((w * (row + 1)) / h));
    ctx.fillRect(x + Math.floor((w - tw) / 2), y + row, tw, 1);
  }
}

export function drawPickup(
  ctx: CanvasRenderingContext2D,
  kind: PickupKind,
  x: number,
  y: number,
  time: number,
  reduced: boolean,
) {
  const px = Math.round(x);
  const py = Math.round(y);
  fillDisk(ctx, px + 8, py + 9, 8, "rgba(0,0,0,0.35)");
  fillDisk(ctx, px + 8, py + 8, 8, "#A8741A");
  fillDisk(ctx, px + 8, py + 8, 7, "#F6C453");
  fillDisk(ctx, px + 8, py + 8, 5, "#FFF3C4");
  ctx.fillStyle = "#FFFFFF";
  ctx.globalAlpha = reduced ? 0.7 : 0.45 + 0.4 * (0.5 + 0.5 * Math.sin(time * 7));
  ctx.fillRect(px + 5, py + 3, 2, 2);
  ctx.globalAlpha = 1;
  if (!reduced) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(px + 4, py + 3, 8, 10);
    ctx.clip();
    const sweep = Math.floor((time * 14 + px) % 18) - 3;
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    ctx.fillRect(px + sweep, py + 2, 2, 12);
    ctx.restore();
    for (let i = 0; i < 2; i++) {
      if (Math.floor(time * 6 + i) % 2 === 0) continue;
      const ang = time * 3.2 + i * Math.PI;
      const sx = Math.round(px + 8 + Math.cos(ang) * 11);
      const sy = Math.round(py + 8 + Math.sin(ang) * 10);
      ctx.fillStyle = "#FFF8E0";
      ctx.fillRect(sx, sy, 1, 1);
      ctx.fillRect(sx - 1, sy, 1, 1);
      ctx.fillRect(sx + 1, sy, 1, 1);
      ctx.fillRect(sx, sy - 1, 1, 1);
      ctx.fillRect(sx, sy + 1, 1, 1);
    }
  }
  drawCoinMark(ctx, kind, px + 8, py + 8);
}

export function drawHazard(
  ctx: CanvasRenderingContext2D,
  kind: HazardKind,
  x: number,
  y: number,
  w: number,
  h: number,
  tint?: string,
) {
  void kind;
  const px = Math.round(x);
  const py = Math.round(y);
  const color = tint ?? "#F4F4F5";
  const spikeW = 8;
  for (let i = 0; i < w; i += spikeW) {
    const sw = Math.min(spikeW, w - i);
    if (sw < 4) continue;
    spikeTri(ctx, px + i, py, sw, h, "#1A1210");
    spikeTri(ctx, px + i + 1, py + 2, Math.max(2, sw - 2), Math.max(2, h - 2), color);
  }
}

export function drawShadow(ctx: CanvasRenderingContext2D, x: number, y: number, lift: number) {
  const s = Math.max(6, 14 - Math.floor(lift / 6));
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.fillRect(Math.round(x - s / 2), Math.round(y), s, 3);
}
