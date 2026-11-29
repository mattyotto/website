import { drawText, textWidth } from "./font";
import type { LevelDef } from "./types";

const ACCENTURE = "#A100FF";
const PINTEREST = "#E60023";
const CANVA = "#00A3FF";

function disk(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string) {
  ctx.fillStyle = color;
  for (let y = -r; y <= r; y++) {
    const span = Math.floor(Math.sqrt(Math.max(0, r * r - y * y)));
    ctx.fillRect(cx - span, cy + y, span * 2 + 1, 1);
  }
}

/** Accenture lockup: purple greater-than plus the lowercase wordmark. */
function accenture(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.fillStyle = ACCENTURE;
  for (let row = 0; row < 8; row++) {
    const inset = row < 4 ? row : 7 - row;
    ctx.fillRect(x + inset * 2, y + row * 2, 6, 2);
  }
  drawText(ctx, "accenture", x + 22, y + 5, ACCENTURE, 1);
}

/** Pinterest icon: red circle, white P with a long stem. */
function pinterest(ctx: CanvasRenderingContext2D, x: number, y: number) {
  disk(ctx, x + 13, y + 13, 13, PINTEREST);
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(x + 8, y + 5, 2, 16);
  ctx.fillRect(x + 10, y + 5, 6, 2);
  ctx.fillRect(x + 10, y + 11, 5, 2);
  ctx.fillRect(x + 14, y + 7, 2, 4);
}

/** Canva wordmark in one solid blue. */
function canva(ctx: CanvasRenderingContext2D, x: number, y: number) {
  drawText(ctx, "Canva", x, y, CANVA, 2);
}

export function companyLogoSize(id: LevelDef["id"]) {
  if (id === "accenture") return { w: 22 + textWidth("accenture", 1), h: 16 };
  if (id === "pinterest") return { w: 26, h: 26 };
  return { w: textWidth("Canva", 2), h: 14 };
}

export function drawCompanyLogo(ctx: CanvasRenderingContext2D, id: LevelDef["id"], x: number, y: number) {
  const px = Math.round(x);
  const py = Math.round(y);
  if (id === "accenture") accenture(ctx, px, py);
  else if (id === "pinterest") pinterest(ctx, px, py);
  else canva(ctx, px, py);
}
