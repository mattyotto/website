import type { LevelDef } from "./types";

function disk(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string) {
  ctx.fillStyle = color;
  for (let y = -r; y <= r; y++) {
    const span = Math.floor(Math.sqrt(Math.max(0, r * r - y * y)));
    ctx.fillRect(cx - span, cy + y, span * 2 + 1, 1);
  }
}

/** Small original pixel mark for Accenture: a purple greater-than. */
function accenture(ctx: CanvasRenderingContext2D, x: number, y: number, s: number) {
  const u = Math.max(1, Math.round(s / 16));
  ctx.fillStyle = "#4C1D95";
  ctx.fillRect(x, y, s, s);
  ctx.fillStyle = "#C4B5FD";
  for (let row = 0; row < 7; row++) {
    const inset = row < 4 ? row : 6 - row;
    ctx.fillRect(x + (2 + inset) * u, y + (1 + row) * u, 3 * u, u);
  }
}

/** Small original pixel mark for Pinterest: a red circle and a P. */
function pinterest(ctx: CanvasRenderingContext2D, x: number, y: number, s: number) {
  const r = Math.floor(s / 2);
  disk(ctx, x + r, y + r, r, "#9F1239");
  disk(ctx, x + r, y + r, Math.max(2, r - 2), "#E11D48");
  ctx.fillStyle = "#FFF7F7";
  const u = Math.max(1, Math.round(s / 16));
  ctx.fillRect(x + 5 * u, y + 3 * u, u * 2, u * 10);
  ctx.fillRect(x + 7 * u, y + 3 * u, u * 4, u * 2);
  ctx.fillRect(x + 7 * u, y + 7 * u, u * 3, u * 2);
  ctx.fillRect(x + 10 * u, y + 5 * u, u * 2, u * 2);
}

/** Small original pixel mark for Canva: a teal and purple circle with a C. */
function canva(ctx: CanvasRenderingContext2D, x: number, y: number, s: number) {
  const r = Math.floor(s / 2);
  disk(ctx, x + r, y + r, r, "#5B21B6");
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, r, s);
  ctx.clip();
  disk(ctx, x + r, y + r, r, "#14B8C6");
  ctx.restore();
  ctx.fillStyle = "#F8F5FF";
  const u = Math.max(1, Math.round(s / 16));
  ctx.fillRect(x + 6 * u, y + 3 * u, u * 6, u * 2);
  ctx.fillRect(x + 4 * u, y + 5 * u, u * 3, u * 6);
  ctx.fillRect(x + 6 * u, y + 11 * u, u * 6, u * 2);
}

export function drawCompanyLogo(ctx: CanvasRenderingContext2D, id: LevelDef["id"], x: number, y: number, size = 24) {
  const px = Math.round(x);
  const py = Math.round(y);
  if (id === "accenture") accenture(ctx, px, py, size);
  else if (id === "pinterest") pinterest(ctx, px, py, size);
  else canva(ctx, px, py, size);
}
