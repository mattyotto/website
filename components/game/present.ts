import { drawText, drawTextCentered, drawTextShadowed, textWidth, wrapText } from "./font";
import { LEVELS } from "./levels";
import { drawCompanyLogo } from "./logos";
import { bakeSky, drawFloor, drawPlatform } from "./scenery";
import { drawHazard, drawHeart, drawMatty, drawPickup, drawShadow, drawSkillIcon } from "./sprites";
import type { PickupKind, Pose, Skill } from "./types";
import { GROUND_Y, VIEW_H, VIEW_W } from "./types";

export type DrawPlatform = { x: number; y: number; w: number; h: number; style: import("./types").PlatformStyle };
export type DrawHazard = {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: import("./types").HazardKind;
  tint?: string;
};
export type DrawPickup = { x: number; y: number; kind: PickupKind; taken: boolean };

export type FrameState = {
  mode: "title" | "play" | "levelup" | "over" | "end";
  levelIndex: number;
  camX: number;
  clock: number;
  decor: number;
  reduced: boolean;
  introT: number;
  flash: number;
  shake: number;
  hearts: number;
  maxHearts: number;
  earned: Skill[];
  collected: number;
  score: number;
  best: number;
  player: {
    x: number;
    y: number;
    w: number;
    h: number;
    pose: Pose;
    frame: number;
    facing: 1 | -1;
    iframe: number;
    grounded: boolean;
  };
  platforms: DrawPlatform[];
  hazards: DrawHazard[];
  pickups: DrawPickup[];
  layers: { sky: HTMLCanvasElement; far: HTMLCanvasElement; mid: HTMLCanvasElement } | null;
};

const CREAM = "#F6F1E6";
const MUTED = "#CDBFAE";
const GOLD = "#F6C56B";

function panel(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, border: string) {
  ctx.fillStyle = "#07040E";
  ctx.fillRect(x + 3, y + 4, w, h);
  ctx.fillStyle = "#1A1426";
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = border;
  ctx.fillRect(x, y, w, 2);
  ctx.fillRect(x, y + h - 2, w, 2);
  ctx.fillRect(x, y, 2, h);
  ctx.fillRect(x + w - 2, y, 2, h);
  ctx.fillStyle = "#3A2E4E";
  ctx.fillRect(x + 2, y + 2, w - 4, 1);
}

function visible(x: number, w: number, cam: number) {
  return x + w >= cam - 24 && x <= cam + VIEW_W + 24;
}

let titleSkies: HTMLCanvasElement[] | null = null;

function drawTitle(ctx: CanvasRenderingContext2D, state: FrameState) {
  const col = VIEW_W / 3;
  if (!titleSkies) titleSkies = LEVELS.map((level) => bakeSky(level.theme, col, VIEW_H));
  titleSkies.forEach((sky, i) => ctx.drawImage(sky, i * col, 0));

  LEVELS.forEach((level, i) => {
    const x = i * col;
    ctx.fillStyle = level.theme.floorA;
    ctx.fillRect(x, GROUND_Y - 18, col, VIEW_H - (GROUND_Y - 18));
    ctx.fillStyle = level.theme.accent;
    ctx.fillRect(x, GROUND_Y - 18, col, 3);
    if (level.theme.scenery === "towers") {
      ctx.fillStyle = "#3A2068";
      ctx.fillRect(x + 16, 96, 26, 90);
      ctx.fillRect(x + 52, 120, 22, 66);
      ctx.fillStyle = "#F0D48A";
      ctx.fillRect(x + 22, 112, 2, 3);
      ctx.fillRect(x + 30, 112, 2, 3);
      ctx.fillStyle = "#DDD6FE";
      ctx.fillRect(x + 62, 108, 3, 8);
      ctx.fillRect(x + 65, 111, 4, 3);
      ctx.fillRect(x + 69, 108, 3, 8);
    } else if (level.theme.scenery === "boards") {
      ctx.fillStyle = "#C48955";
      ctx.fillRect(x + 18, 100, 70, 62);
      ctx.fillStyle = "#FFF8F4";
      ctx.fillRect(x + 26, 108, 54, 42);
      ctx.fillStyle = "#E24B5A";
      ctx.fillRect(x + 30, 114, 46, 24);
      ctx.fillStyle = "#E11D38";
      ctx.fillRect(x + 50, 102, 5, 5);
    } else {
      ctx.fillStyle = "#14C4C8";
      ctx.beginPath();
      ctx.arc(x + 36, 128, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#7A3FE4";
      ctx.fillRect(x + 60, 112, 28, 28);
      ctx.fillStyle = "#FFB703";
      ctx.fillRect(x + 64, 144, 8, 10);
      ctx.fillStyle = "#FF6B6B";
      ctx.fillRect(x + 74, 144, 8, 10);
    }
    drawTextCentered(ctx, level.company, x + col / 2, 58, CREAM, 1, true);
  });

  ctx.fillStyle = "#100C16";
  ctx.fillRect(0, 0, VIEW_W, 48);
  ctx.fillStyle = GOLD;
  ctx.fillRect(0, 48, VIEW_W, 2);
  drawTextCentered(ctx, "CAREER RUN", VIEW_W / 2, 6, GOLD, 2, true);
  drawTextCentered(ctx, "Tap to jump", VIEW_W / 2, 28, CREAM, 1);

  const t = state.decor;
  const breathe = state.reduced ? 0 : Math.sin(t * 2.3) * 1.8;
  const sway = state.reduced ? 0 : Math.sin(t * 1.15) * 1.5;
  const phase = t % 4.4;
  const fidget = !state.reduced && phase > 3.65 ? Math.sin(((phase - 3.65) / 0.75) * Math.PI) * 4 : 0;
  const blink = !state.reduced && phase > 1.9 && phase < 2.08;
  drawShadow(ctx, VIEW_W / 2 + sway, GROUND_Y, breathe + fidget);
  drawMatty(ctx, VIEW_W / 2 + sway, GROUND_Y - breathe - fidget, "idle", 0, 1, blink);
  const pulse = state.reduced ? 1 : 1 + Math.sin(t * 4.6) * 0.075;
  drawPixelButton(ctx, GO_BAND.title, "Play", pulse);
}

function drawWorld(ctx: CanvasRenderingContext2D, state: FrameState) {
  const level = LEVELS[state.levelIndex];
  const theme = level.theme;
  const cam = Math.round(state.camX);
  if (state.layers) {
    ctx.drawImage(state.layers.sky, 0, 0);
    drawFloor(ctx, cam, theme, state.reduced);
    const far = state.reduced ? 0.08 : 0.24;
    const mid = state.reduced ? 0.14 : 0.48;
    const farX = Math.round(cam * far);
    const midX = Math.round(cam * mid);
    ctx.drawImage(state.layers.far, farX, 0, VIEW_W, VIEW_H, 0, 0, VIEW_W, VIEW_H);
    ctx.drawImage(state.layers.mid, midX, 0, VIEW_W, VIEW_H, 0, 0, VIEW_W, VIEW_H);
  }

  const grounds = state.platforms.filter((p) => p.style === "ground").sort((a, b) => a.x - b.x);
  let cursor = 0;
  for (const g of grounds) {
    if (g.x > cursor + 1) {
      const px = Math.round(cursor - cam);
      const pw = g.x - cursor;
      const ph = VIEW_H - GROUND_Y + 4;
      ctx.fillStyle = "#140404";
      ctx.fillRect(px, GROUND_Y, pw, ph);
      for (let row = 0; row < ph; row += 6) {
        ctx.fillStyle = row % 12 === 0 ? "#FF5A1F" : "#FACC15";
        ctx.fillRect(px, GROUND_Y + row, pw, 3);
      }
      ctx.fillStyle = "#FF3B1F";
      ctx.fillRect(px, GROUND_Y - 2, pw, 3);
    }
    cursor = Math.max(cursor, g.x + g.w);
  }

  for (const hz of state.hazards) {
    if (hz.kind !== "spike" || !visible(hz.x, hz.w, cam)) continue;
    drawHazard(ctx, hz.kind, hz.x - cam, hz.y, hz.w, hz.h);
  }

  const plats = [...state.platforms].sort((a, b) => a.y - b.y);
  for (const p of plats) {
    if (!visible(p.x, p.w, cam)) continue;
    drawPlatform(ctx, theme, p.style, p.x - cam, p.y, p.w, p.h);
  }

  for (const hz of state.hazards) {
    if (hz.kind === "spike" || !visible(hz.x, hz.w, cam)) continue;
    drawHazard(ctx, hz.kind, hz.x - cam, hz.y, hz.w, hz.h);
  }

  for (const pk of state.pickups) {
    if (pk.taken || !visible(pk.x, 16, cam)) continue;
    const bob = state.reduced ? 0 : Math.sin(state.clock * 3 + pk.x * 0.05) * 2;
    drawPickup(ctx, pk.kind, pk.x - cam, pk.y + bob);
  }

  drawStart(ctx, level.spawn.x - cam);
  drawGoal(ctx, level.goal.x - cam);

  if (!state.reduced) {
    ctx.fillStyle = theme.accent2;
    for (let i = 0; i < 10; i++) {
      const px = Math.round((i * 137 + state.decor * (10 + i) * 4 + cam * 0.15) % (VIEW_W + 20)) - 10;
      const py = 36 + ((i * 47) % 70);
      ctx.globalAlpha = 0.28;
      ctx.fillRect(px, py, 2, 2);
    }
    ctx.globalAlpha = 1;
  }

  const p = state.player;
  const center = p.x + p.w / 2 - cam;
  const feet = p.y + p.h;
  drawShadow(ctx, center, p.grounded ? feet : feet + 2, p.grounded ? 0 : 16);
  const blinkSprite = p.iframe > 0 && Math.floor(state.clock * 18) % 2 === 0;
  if (!blinkSprite) {
    const blink = p.pose === "idle" && !state.reduced && state.clock % 3.2 > 3.02;
    drawMatty(ctx, center, feet, p.pose, p.frame, p.facing, blink);
  }
}

function checker(ctx: CanvasRenderingContext2D, x: number, y: number, cols: number, rows: number, cell: number) {
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      ctx.fillStyle = (row + col) % 2 === 0 ? "#F8FAFC" : "#111111";
      ctx.fillRect(x + col * cell, y + row * cell, cell, cell);
    }
  }
}

function drawStart(ctx: CanvasRenderingContext2D, x: number) {
  const px = Math.round(x);
  const top = GROUND_Y - 46;
  ctx.fillStyle = "#14532D";
  ctx.fillRect(px, top, 4, 46);
  ctx.fillRect(px + 46, top, 4, 46);
  ctx.fillStyle = "#22C55E";
  ctx.fillRect(px, top, 50, 14);
  ctx.fillStyle = "#052E16";
  ctx.fillRect(px + 2, top + 2, 46, 2);
  drawText(ctx, "START", px + 6, top + 4, "#F0FDF4", 1);
}

function drawGoal(ctx: CanvasRenderingContext2D, x: number) {
  const px = Math.round(x);
  const top = 52;
  const postH = GROUND_Y - top;
  ctx.fillStyle = "#111111";
  ctx.fillRect(px - 4, top, 6, postH);
  ctx.fillRect(px + 56, top, 6, postH);
  checker(ctx, px + 2, top + 8, 10, 6, 5);
  checker(ctx, px + 62, top + 4, 4, 5, 4);
  ctx.fillStyle = "#F8FAFC";
  ctx.fillRect(px - 1, top + 40, 60, 10);
  drawText(ctx, "FINISH", px + 8, top + 42, "#111111", 1);
}

function drawChips(ctx: CanvasRenderingContext2D, skills: Skill[], y0: number) {
  let x = 8;
  let y = y0;
  for (const skill of skills) {
    const w = 16 + textWidth(skill.tag, 1);
    if (x + w > VIEW_W - 8) {
      x = 8;
      y += 14;
    }
    ctx.fillStyle = "rgba(8,6,14,0.72)";
    ctx.fillRect(x, y, w, 12);
    ctx.fillStyle = GOLD;
    ctx.fillRect(x, y, w, 1);
    drawSkillIcon(ctx, skill.id, x + 2, y + 1);
    drawText(ctx, skill.tag, x + 14, y + 3, CREAM, 1);
    x += w + 4;
  }
}

function drawHud(ctx: CanvasRenderingContext2D, state: FrameState) {
  const level = LEVELS[state.levelIndex];
  for (let i = 0; i < state.maxHearts; i++) drawHeart(ctx, 8 + i * 10, 6, i < state.hearts);
  const score = String(state.score);
  const best = `HI ${state.best}`;
  drawTextShadowed(ctx, score, VIEW_W - 8 - textWidth(score, 1), 6, GOLD, 1);
  drawTextShadowed(ctx, best, VIEW_W - 8 - textWidth(best, 1), 16, CREAM, 1);
  drawTextCentered(ctx, level.company, VIEW_W / 2, 6, CREAM, 1, true);
  if (state.earned.length) drawChips(ctx, state.earned, 28);

  const progress = Math.max(0, Math.min(1, state.player.x / level.goal.x));
  ctx.fillStyle = "#07040E";
  ctx.fillRect(0, VIEW_H - 3, VIEW_W, 3);
  ctx.fillStyle = level.theme.accent;
  ctx.fillRect(0, VIEW_H - 3, Math.round(VIEW_W * progress), 3);
}

function drawBanner(ctx: CanvasRenderingContext2D, state: FrameState) {
  if (state.introT > 1.05) return;
  const level = LEVELS[state.levelIndex];
  const alpha = !state.reduced && state.introT > 0.72 ? 1 - (state.introT - 0.72) / 0.33 : 1;
  ctx.save();
  ctx.globalAlpha = Math.max(0, alpha);
  panel(ctx, 24, 64, VIEW_W - 48, 78, level.theme.accent);
  drawCompanyLogo(ctx, level.id, 36, 72, 28);
  drawText(ctx, level.company, 72, 74, GOLD, 1);
  drawText(ctx, level.role, 72, 88, CREAM, 1);
  drawText(ctx, level.blurb, 72, 104, MUTED, 1);
  ctx.restore();
}

function drawLevelUp(ctx: CanvasRenderingContext2D, state: FrameState) {
  const level = LEVELS[state.levelIndex];
  ctx.fillStyle = "rgba(8,6,14,0.82)";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const panelY = 92;
  if (!state.reduced) {
    const bob = Math.sin(state.decor * 3) * 1;
    drawMatty(ctx, VIEW_W / 2, panelY + bob, "win", 0, 1, false);
  } else {
    drawMatty(ctx, VIEW_W / 2, panelY, "win", 0, 1, false);
  }
  const h = 250 - panelY;
  panel(ctx, 22, panelY, 340, h, level.theme.accent);
  let y = panelY + 8;
  drawCompanyLogo(ctx, level.id, VIEW_W / 2 - 14, y, 28);
  y += 32;
  drawTextCentered(ctx, "LEVEL UP", VIEW_W / 2, y, GOLD, 2, true);
  y += 16;
  drawTextCentered(ctx, level.company, VIEW_W / 2, y, CREAM, 2, true);
  y += 16;
  drawTextCentered(ctx, level.role, VIEW_W / 2, y, CREAM, 1);
  y += 9;
  drawTextCentered(ctx, level.period, VIEW_W / 2, y, MUTED, 1);
  y += 12;
  drawText(ctx, "New skills", 36, y, GOLD, 1);
  y += 11;
  for (const skill of level.skills) {
    drawSkillIcon(ctx, skill.id, 36, y - 1);
    drawText(ctx, skill.name, 50, y, CREAM, 1);
    y += 9;
    for (const line of wrapText(skill.detail, VIEW_W - 80, 1)) {
      drawText(ctx, line, 50, y, MUTED, 1);
      y += 8;
    }
    y += 2;
  }
  drawPixelButton(ctx, GO_BAND.levelup, "Continue");
}

function drawEnd(ctx: CanvasRenderingContext2D, state: FrameState) {
  if (!titleSkies) titleSkies = LEVELS.map((level) => bakeSky(level.theme, 128, VIEW_H));
  titleSkies.forEach((sky, i) => ctx.drawImage(sky, i * 128, 0));
  ctx.fillStyle = "rgba(8,6,14,0.78)";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawMatty(ctx, VIEW_W / 2, 78, "win", 0, 1, false);
  panel(ctx, 24, 86, VIEW_W - 48, 164, GOLD);
  drawTextCentered(ctx, "SHIPPED", VIEW_W / 2, 96, GOLD, 2, true);
  drawTextCentered(ctx, `Score ${state.score}`, VIEW_W / 2, 118, CREAM, 1);
  drawTextCentered(ctx, `Best ${state.best}`, VIEW_W / 2, 130, MUTED, 1);
  let y = 148;
  for (const skill of state.earned) {
    drawSkillIcon(ctx, skill.id, 40, y - 1);
    drawText(ctx, skill.name, 54, y, CREAM, 1);
    y += 12;
  }
  drawPixelButton(ctx, GO_BAND.end, "Again");
}

export const GO_BAND = {
  title: { y: 118, w: 112, h: 32 },
  levelup: { y: 262, w: 156, h: 30 },
  over: { y: 188, w: 124, h: 32 },
  end: { y: 262, w: 120, h: 30 },
};

function drawPixelButton(
  ctx: CanvasRenderingContext2D,
  band: { y: number; w: number; h: number },
  label: string,
  scale = 1,
) {
  const cx = VIEW_W / 2;
  const cy = band.y + band.h / 2;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.translate(-cx, -cy);
  const x = Math.round((VIEW_W - band.w) / 2);
  const y = band.y;
  ctx.fillStyle = "#062812";
  ctx.fillRect(x + 3, y + 3, band.w, band.h);
  ctx.fillStyle = "#3DDC57";
  ctx.fillRect(x, y, band.w, band.h);
  ctx.fillStyle = "#062812";
  ctx.fillRect(x, y, band.w, 2);
  ctx.fillRect(x, y + band.h - 2, band.w, 2);
  ctx.fillRect(x, y, 2, band.h);
  ctx.fillRect(x + band.w - 2, y, 2, band.h);
  ctx.fillStyle = "#C8FFD4";
  ctx.fillRect(x + 3, y + 3, band.w - 6, 2);
  ctx.fillStyle = "#14963A";
  ctx.fillRect(x + 3, y + band.h - 5, band.w - 6, 2);
  const textScale = label.length > 9 ? 1 : 2;
  const textY = y + Math.floor((band.h - 7 * textScale) / 2);
  drawTextCentered(ctx, label, VIEW_W / 2, textY, "#062812", textScale);
  ctx.restore();
}

function drawGameOver(ctx: CanvasRenderingContext2D, state: FrameState) {
  ctx.fillStyle = "rgba(8,6,14,0.84)";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, 36, 78, VIEW_W - 72, 150, "#E23B4A");
  drawTextCentered(ctx, "GAME OVER", VIEW_W / 2, 96, "#FF8A9A", 2, true);
  drawTextCentered(ctx, `Score ${state.score}`, VIEW_W / 2, 126, CREAM, 1);
  drawTextCentered(ctx, `Best ${state.best}`, VIEW_W / 2, 142, GOLD, 1);
  drawPixelButton(ctx, GO_BAND.over, "Retry");
}

export function render(ctx: CanvasRenderingContext2D, state: FrameState) {
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = "#07060C";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  if (state.mode === "title") {
    drawTitle(ctx, state);
    return;
  }

  ctx.save();
  if (state.shake > 0 && !state.reduced && state.mode === "play") {
    const mag = state.shake * 8;
    ctx.translate(Math.round(Math.sin(state.clock * 55) * mag), Math.round(Math.cos(state.clock * 62) * mag * 0.6));
  }
  drawWorld(ctx, state);
  ctx.restore();

  if (state.flash > 0) {
    ctx.fillStyle = `rgba(226, 59, 74, ${Math.min(0.35, state.flash)})`;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }

  if (state.mode === "play" && state.introT < 0.22 && !state.reduced) {
    ctx.fillStyle = `rgba(0,0,0,${1 - state.introT / 0.22})`;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }

  if (state.mode === "play") {
    drawHud(ctx, state);
    drawBanner(ctx, state);
  }
  if (state.mode === "levelup") {
    drawLevelUp(ctx, state);
    drawHud(ctx, state);
  }
  if (state.mode === "over") drawGameOver(ctx, state);
  if (state.mode === "end") drawEnd(ctx, state);
}
