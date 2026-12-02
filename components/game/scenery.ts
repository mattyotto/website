import type { LevelDef, PlatformStyle, Theme } from "./types";
import { GROUND_Y, VIEW_H, VIEW_W } from "./types";

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function rgb(hex: string) {
  const n = Number.parseInt(hex.slice(1), 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

export function bakeSky(theme: Theme, width = VIEW_W, height = VIEW_H): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  const img = ctx.createImageData(width, height);
  const a = rgb(theme.skyTop);
  const b = rgb(theme.skyBot);
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const rng = mulberry32(theme.id.length * 97 + 3);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const t = y / (height - 1);
      const dither = (bayer[(y % 4) * 4 + (x % 4)] / 16 - 0.5) * 0.12;
      const tt = Math.min(1, Math.max(0, t + dither));
      const dx = (x / width - 0.5) * 2;
      const dy = (y / height - 0.45) * 2;
      const vig = Math.min(0.28, Math.hypot(dx, dy) * 0.16);
      let r = a.r + (b.r - a.r) * tt;
      let g = a.g + (b.g - a.g) * tt;
      let bl = a.b + (b.b - a.b) * tt;
      r *= 1 - vig;
      g *= 1 - vig;
      bl *= 1 - vig;
      if (theme.stars && y < height * 0.42 && rng() > 0.997) {
        r = 255;
        g = 244;
        bl = 220;
      }
      const i = (y * width + x) * 4;
      img.data[i] = r;
      img.data[i + 1] = g;
      img.data[i + 2] = bl;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

function fillDisk(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string) {
  ctx.fillStyle = color;
  for (let y = -Math.ceil(r); y <= r; y++) {
    const span = Math.floor(Math.sqrt(Math.max(0, r * r - y * y)));
    ctx.fillRect(cx - span, cy + y, span * 2 + 1, 1);
  }
}

function fillTri(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, color: string) {
  ctx.fillStyle = color;
  for (let row = 0; row < s; row++) {
    const w = Math.max(1, Math.floor(((row + 1) / s) * s));
    ctx.fillRect(x + Math.floor((s - w) / 2), y + row, w, 1);
  }
}

function drawTowers(ctx: CanvasRenderingContext2D, level: LevelDef, far: boolean) {
  const rng = mulberry32(far ? 11 : 29);
  const base = far ? Math.round(VIEW_H * 0.58) : GROUND_Y - 12;
  const body = far ? "#3C2770" : "#6A48A4";
  const roof = far ? "#53408A" : "#8C6CC0";
  const side = far ? "#241448" : "#3A2068";
  const win = far ? "#24143F" : "#1A1030";
  const lit = "#F0D48A";
  const step = far ? 46 : 86;
  for (let x = 8; x < level.width; x += step + Math.floor(rng() * (far ? 24 : 40))) {
    const w = (far ? 22 : 34) + Math.floor(rng() * (far ? 26 : 36));
    const h = (far ? 28 : 48) + Math.floor(rng() * (far ? 46 : 64));
    const y = base - h;
    ctx.fillStyle = side;
    ctx.fillRect(x + 5, y + 6, w, h);
    ctx.fillStyle = body;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = roof;
    ctx.fillRect(x, y, w, 3);
    if (rng() > 0.62) {
      ctx.fillStyle = far ? "#8D78C4" : "#DDD6FE";
      ctx.fillRect(x + 4, y - 7, 3, 7);
      ctx.fillRect(x + 7, y - 4, 4, 4);
      ctx.fillRect(x + 11, y - 7, 3, 7);
    }
    for (let wy = y + 8; wy < y + h - 6; wy += 7) {
      for (let wx = x + 4; wx < x + w - 5; wx += 6) {
        ctx.fillStyle = rng() > 0.8 ? lit : win;
        ctx.fillRect(wx, wy, 2, 3);
      }
    }
  }
}

function drawBoards(ctx: CanvasRenderingContext2D, level: LevelDef, far: boolean) {
  const rng = mulberry32(far ? 5 : 9);
  const photos = ["#E24B5A", "#F2A3A8", "#7D2A3A", "#F6D38A", "#3A6B8C", "#F7F1E8"];
  for (let x = 12; x < level.width; x += (far ? 78 : 110) + Math.floor(rng() * 36)) {
    const w = (far ? 40 : 58) + Math.floor(rng() * 28);
    const h = (far ? 30 : 42) + Math.floor(rng() * 26);
    const y = (far ? 52 : 78) + Math.floor(rng() * 64);
    ctx.fillStyle = far ? "#6A3A28" : "#8A4E30";
    ctx.fillRect(x + 4, y + 4, w, h);
    ctx.fillStyle = far ? "#A56B45" : "#D29A62";
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = far ? "#C48A5A" : "#E7B888";
    ctx.fillRect(x, y, w, 3);
    const pw = w - 14;
    const ph = h - 16;
    ctx.fillStyle = "#FFF8F4";
    ctx.fillRect(x + 7, y + 6, pw, ph);
    ctx.fillStyle = photos[Math.floor(rng() * photos.length)];
    ctx.fillRect(x + 9, y + 8, pw - 4, Math.max(6, ph - 10));
    ctx.fillStyle = "#B11228";
    fillDisk(ctx, x + Math.floor(w / 2), y + 4, far ? 2 : 3, "#E11D38");
    ctx.fillStyle = "#FFF";
    ctx.fillRect(x + Math.floor(w / 2) - 1, y + 3, 2, 2);
  }
}

function drawStudio(ctx: CanvasRenderingContext2D, level: LevelDef, far: boolean) {
  const rng = mulberry32(far ? 21 : 44);
  const palette = ["#14C4C8", "#7A3FE4", "#2F6FE8", "#FFB703", "#FF6B6B", "#F4F0FF"];
  for (let x = 16; x < level.width; x += (far ? 64 : 96) + Math.floor(rng() * 40)) {
    const kind = Math.floor(rng() * 4);
    const y = 52 + Math.floor(rng() * (far ? 90 : 70));
    const col = palette[Math.floor(rng() * palette.length)];
    const s = (far ? 12 : 18) + Math.floor(rng() * 16);
    const shadow = "#120A1C";
    if (kind === 0) {
      fillDisk(ctx, x + 2, y + 3, s / 2, shadow);
      fillDisk(ctx, x, y, s / 2, col);
    } else if (kind === 1) {
      ctx.fillStyle = shadow;
      ctx.fillRect(x + 3, y + 3, s + 22, s);
      ctx.fillStyle = "#F7F4FF";
      ctx.fillRect(x, y, s + 22, s);
      ctx.fillStyle = col;
      ctx.fillRect(x, y, s + 22, 4);
      ctx.fillStyle = "#C8C0D8";
      ctx.fillRect(x + 4, y + 8, s + 10, 2);
      ctx.fillRect(x + 4, y + 12, s + 4, 2);
    } else if (kind === 2) {
      fillTri(ctx, x + 2, y + 3, s, shadow);
      fillTri(ctx, x, y, s, col);
    } else {
      palette.slice(0, 4).forEach((color, i) => {
        ctx.fillStyle = color;
        ctx.fillRect(x + i * 8, y, 8, far ? 8 : 12);
      });
    }
  }
}

export function bakeParallax(level: LevelDef, far: boolean): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = level.width;
  canvas.height = VIEW_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  ctx.imageSmoothingEnabled = false;
  if (level.theme.scenery === "towers") drawTowers(ctx, level, far);
  else if (level.theme.scenery === "boards") drawBoards(ctx, level, far);
  else drawStudio(ctx, level, far);
  return canvas;
}

export function drawFloor(
  ctx: CanvasRenderingContext2D,
  camX: number,
  theme: Theme,
  reduced: boolean,
) {
  const horizon = Math.round(VIEW_H * 0.46);
  const scroll = (reduced ? camX * 0.2 : camX) * 0.55;
  for (let i = 0; i < 12; i++) {
    const t0 = i / 12;
    const t1 = (i + 1) / 12;
    const y0 = horizon + (VIEW_H - horizon) * t0 * t0;
    const y1 = horizon + (VIEW_H - horizon) * t1 * t1;
    const band = Math.floor(i + scroll / 36) % 2 === 0;
    ctx.fillStyle = band ? theme.floorA : theme.floorB;
    ctx.fillRect(0, Math.floor(y0), VIEW_W, Math.ceil(y1 - y0) + 1);
  }
  const spacing = 42;
  const i0 = Math.floor((scroll - 600) / spacing);
  const i1 = Math.ceil((scroll + 600) / spacing);
  ctx.fillStyle = theme.floorLine;
  for (let i = i0; i <= i1; i++) {
    const worldX = i * spacing - scroll;
    const xTop = VIEW_W / 2 + worldX * 0.05;
    const xBot = VIEW_W / 2 + worldX * 1.35;
    const steps = 8;
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const y = horizon + (VIEW_H - horizon) * t * t;
      const y2 = horizon + (VIEW_H - horizon) * ((s + 1) / steps) ** 2;
      const x = xTop + (xBot - xTop) * t;
      ctx.fillRect(Math.round(x), Math.round(y), 1, Math.max(1, Math.round(y2 - y)));
    }
  }
}

const SWATCH = ["#14C4C8", "#7A3FE4", "#FFB703", "#FF6B6B"];

export function drawPlatform(
  ctx: CanvasRenderingContext2D,
  theme: Theme,
  style: PlatformStyle,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const px = Math.round(x);
  const py = Math.round(y);
  ctx.fillStyle = "#07040C";
  ctx.fillRect(px + 4, py + 5, w, h);
  if (style === "swatch") {
    ctx.fillStyle = theme.stepFront;
    ctx.fillRect(px, py + 5, w, Math.max(8, h - 5));
    ctx.fillStyle = theme.stepSide;
    ctx.fillRect(px + w - 5, py + 5, 5, Math.max(8, h - 5));
    const bw = Math.ceil(w / 4);
    SWATCH.forEach((color, i) => {
      ctx.fillStyle = color;
      ctx.fillRect(px + i * bw, py, i === 3 ? w - i * bw : bw, 6);
    });
    return;
  }
  const top = style === "ground" ? theme.groundTop : style === "card" ? "#FFFEFF" : theme.stepTop;
  const front = style === "ground" ? theme.groundFront : style === "card" ? "#E4E0F2" : theme.stepFront;
  const side = style === "ground" ? theme.groundSide : style === "card" ? "#B7B0CC" : theme.stepSide;
  ctx.fillStyle = front;
  ctx.fillRect(px, py + 5, w, Math.max(8, h - 5));
  ctx.fillStyle = side;
  ctx.fillRect(px + w - 5, py + 5, 5, Math.max(8, h - 5));
  ctx.fillStyle = top;
  ctx.fillRect(px, py, w, 6);
  ctx.fillStyle = "rgba(255,255,255,0.45)";
  ctx.fillRect(px + 1, py + 1, Math.max(0, w - 2), 1);

  if (style === "ground") {
    ctx.fillStyle = theme.groundSpeck;
    for (let sx = px + 8; sx < px + w - 4; sx += 16) ctx.fillRect(sx, py + 10, 2, 1);
  } else if (style === "glass") {
    ctx.fillStyle = "#C4B5FD";
    ctx.fillRect(px + 6, py + 8, 3, 5);
    ctx.fillRect(px + 9, py + 10, 3, 3);
    ctx.fillRect(px + 12, py + 8, 3, 5);
  } else if (style === "board") {
    ctx.fillStyle = "#E11D38";
    ctx.fillRect(px + 4, py + 1, 3, 3);
    ctx.fillStyle = "#FFF";
    ctx.fillRect(px + 5, py + 2, 1, 1);
    ctx.fillStyle = "#E7C8B0";
    ctx.fillRect(px + 8, py + 8, Math.min(28, w - 16), 2);
  } else if (style === "card") {
    const header = Math.floor(px / 90) % 2 === 0 ? "#14C4C8" : "#7A3FE4";
    ctx.fillStyle = header;
    ctx.fillRect(px, py, w, 3);
    ctx.fillStyle = "#D9D4E8";
    ctx.fillRect(px + 4, py + 8, Math.min(36, w - 10), 2);
    ctx.fillRect(px + 4, py + 12, Math.min(24, w - 14), 2);
  }
}
