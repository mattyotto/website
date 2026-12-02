import { drawText, textWidth } from "./font";
import type { LevelDef } from "./types";

const ACCENTURE = "#A100FF";
const PINTEREST = "#E60023";
const CANVA = "#00A3FF";

/** Traced from the real Pinterest mark: red disc, white bowl, pin tail. */
const PINTEREST_MARK = [
  "......................",
  ".......RRRRRRRR.......",
  ".....RRRRRRRRRRRR.....",
  "....RRRRRRRRRRRRRR....",
  "...RRRRRWWWWWWRRRRR...",
  "..RRRRRWWWWWWWWWRRRR..",
  "..RRRWWWWWRRWWWWWRRR..",
  ".RRRRWWWRRRRRRWWWRRRR.",
  ".RRRWWWRRRRRRRWWWRRRR.",
  ".RRRWWWRRRRRRRWWWRRRR.",
  ".RRRWWWRRRRRRRWWWRRRR.",
  ".RRRWWWRRRRRRRWWWRRRR.",
  ".RRRWWWRRRRRRRWWWRRRR.",
  ".RRRRWWRRRRRRRWWWRRRR.",
  ".RRRRRWWRRRRRWWWRRRRR.",
  "..RRRRRWWWWWWWWWRRRR..",
  "..RRRRRWWWWWWWWRRRRR..",
  "...RRRRWWWWWRRRRRRR...",
  "....RRRWWWRRRRRRRR....",
  ".....RRWWRRRRRRRR.....",
  "......RRRRRRRRRR......",
  "......................",
];

const PINTEREST_COIN = [
  "..RRRRRRR..",
  ".RRWWWWWRR.",
  "RRWWRRRWWRR",
  "RRWWRRRWWRR",
  "RRWWRRRWWRR",
  "RRWWWWWWWRR",
  ".RRWWWWWRR.",
  "..RRWWRRR..",
  "...RRRRR...",
  "....RRR....",
  "...........",
];

function assertMark(rows: readonly string[], width: number) {
  if (rows.length !== width || rows.some((row) => row.length !== width)) {
    throw new Error("Pinterest mark is not square");
  }
}

assertMark(PINTEREST_MARK, 22);
assertMark(PINTEREST_COIN, 11);

function blit(ctx: CanvasRenderingContext2D, x: number, y: number, rows: readonly string[]) {
  rows.forEach((row, iy) => {
    [...row].forEach((ch, ix) => {
      if (ch === ".") return;
      ctx.fillStyle = ch === "W" ? "#FFFFFF" : PINTEREST;
      ctx.fillRect(x + ix, y + iy, 1, 1);
    });
  });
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

function pinterest(ctx: CanvasRenderingContext2D, x: number, y: number) {
  blit(ctx, x, y, PINTEREST_MARK);
}

/** Canva wordmark in one solid blue. */
function canva(ctx: CanvasRenderingContext2D, x: number, y: number) {
  drawText(ctx, "Canva", x, y, CANVA, 2);
}

export function companyLogoSize(id: LevelDef["id"]) {
  if (id === "accenture") return { w: 22 + textWidth("accenture", 1), h: 16 };
  if (id === "pinterest") return { w: 22, h: 22 };
  return { w: textWidth("Canva", 2), h: 14 };
}

export function drawCompanyLogo(ctx: CanvasRenderingContext2D, id: LevelDef["id"], x: number, y: number) {
  const px = Math.round(x);
  const py = Math.round(y);
  if (id === "accenture") accenture(ctx, px, py);
  else if (id === "pinterest") pinterest(ctx, px, py);
  else canva(ctx, px, py);
}

/** Tiny mark centered on a coin face. */
export function drawCoinMark(ctx: CanvasRenderingContext2D, id: LevelDef["id"], cx: number, cy: number) {
  const x = Math.round(cx);
  const y = Math.round(cy);
  if (id === "accenture") {
    ctx.fillStyle = ACCENTURE;
    for (let row = 0; row < 7; row++) {
      const inset = row < 4 ? row : 6 - row;
      ctx.fillRect(x - 3 + inset, y - 3 + row, 3, 1);
    }
    return;
  }
  if (id === "pinterest") {
    blit(ctx, x - 5, y - 5, PINTEREST_COIN);
    return;
  }
  ctx.fillStyle = CANVA;
  ctx.fillRect(x - 3, y - 3, 6, 2);
  ctx.fillRect(x - 3, y - 1, 2, 3);
  ctx.fillRect(x - 3, y + 2, 6, 2);
}
