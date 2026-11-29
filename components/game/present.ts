import { drawText, drawTextCentered, drawTextShadowed, textWidth, wrapText } from "./font";
import { LEVELS } from "./levels";
import { bakeSky, drawFloor, drawPlatform } from "./scenery";
import { drawHazard, drawHeart, drawMatty, drawPickup, drawShadow, drawSkillIcon } from "./sprites";
import type { PickupKind, Pose, Skill, Theme } from "./types";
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
  mode: "title" | "play" | "levelup" | "end";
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
  if (!titleSkies) titleSkies = LEVELS.map((level) => bakeSky(level.theme, 128, VIEW_H));
  titleSkies.forEach((sky, i) => ctx.drawImage(sky, i * 128, 0));

  LEVELS.forEach((level, i) => {
    const x = i * 128;
    ctx.fillStyle = level.theme.floorA;
    ctx.fillRect(x, 150, 128, VIEW_H - 150);
    ctx.fillStyle = level.theme.accent;
    ctx.fillRect(x, 150, 128, 3);
    if (level.theme.scenery === "towers") {
      ctx.fillStyle = "#3A2068";
      ctx.fillRect(x + 18, 78, 28, 72);
      ctx.fillRect(x + 58, 96, 22, 54);
      ctx.fillStyle = "#F0D48A";
      ctx.fillRect(x + 24, 90, 2, 3);
      ctx.fillRect(x + 32, 90, 2, 3);
      ctx.fillRect(x + 24, 102, 2, 3);
      ctx.fillStyle = "#DDD6FE";
      ctx.fillRect(x + 70, 86, 3, 8);
      ctx.fillRect(x + 73, 89, 4, 3);
      ctx.fillRect(x + 77, 86, 3, 8);
    } else if (level.theme.scenery === "boards") {
      ctx.fillStyle = "#C48955";
      ctx.fillRect(x + 28, 78, 70, 58);
      ctx.fillStyle = "#FFF8F4";
      ctx.fillRect(x + 36, 86, 54, 40);
      ctx.fillStyle = "#E24B5A";
      ctx.fillRect(x + 40, 90, 46, 24);
      ctx.fillStyle = "#E11D38";
      ctx.fillRect(x + 60, 80, 5, 5);
    } else {
      ctx.fillStyle = "#14C4C8";
      ctx.beginPath();
      ctx.arc(x + 46, 100, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#7A3FE4";
      ctx.fillRect(x + 70, 86, 28, 28);
      ctx.fillStyle = "#FFB703";
      ctx.fillRect(x + 74, 112, 8, 10);
      ctx.fillStyle = "#FF6B6B";
      ctx.fillRect(x + 84, 112, 8, 10);
    }
    drawTextCentered(ctx, level.company, x + 64, 52, CREAM, 1, true);
  });

  ctx.fillStyle = "#100C16";
  ctx.fillRect(0, 0, VIEW_W, 44);
  ctx.fillStyle = GOLD;
  ctx.fillRect(0, 44, VIEW_W, 2);
  drawTextCentered(ctx, "CAREER RUN", VIEW_W / 2, 6, GOLD, 2, true);
  drawTextCentered(ctx, "He runs. You jump.", VIEW_W / 2, 28, CREAM, 1);

  const bob = state.reduced ? 0 : Math.sin(state.decor * 2.2) * 1.2;
  drawShadow(ctx, VIEW_W / 2, 176, 0);
  drawMatty(ctx, VIEW_W / 2, 176 + bob, "idle", 0, 1, !state.reduced && state.decor % 3.4 > 3.15);
  drawPixelButton(ctx, GO_BAND.title, "Go");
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
  ctx.fillStyle = theme.pit;
  for (const g of grounds) {
    if (g.x > cursor + 1) {
      ctx.fillRect(Math.round(cursor - cam), GROUND_Y, g.x - cursor, VIEW_H - GROUND_Y + 4);
    }
    cursor = Math.max(cursor, g.x + g.w);
  }

  for (const hz of state.hazards) {
    if (hz.kind !== "spike" || !visible(hz.x, hz.w, cam)) continue;
    drawHazard(ctx, hz.kind, hz.x - cam, hz.y, hz.w, hz.h, hz.tint);
  }

  const plats = [...state.platforms].sort((a, b) => a.y - b.y);
  for (const p of plats) {
    if (!visible(p.x, p.w, cam)) continue;
    drawPlatform(ctx, theme, p.style, p.x - cam, p.y, p.w, p.h);
  }

  for (const hz of state.hazards) {
    if (hz.kind === "spike" || !visible(hz.x, hz.w, cam)) continue;
    drawHazard(ctx, hz.kind, hz.x - cam, hz.y, hz.w, hz.h, hz.tint);
  }

  for (const pk of state.pickups) {
    if (pk.taken || !visible(pk.x, 16, cam)) continue;
    const bob = state.reduced ? 0 : Math.sin(state.clock * 3 + pk.x * 0.05) * 2;
    drawPickup(ctx, pk.kind, pk.x - cam, pk.y + bob);
  }

  drawGoal(ctx, level.goal.x - cam, level.goal.y, level.goal.w, level.goal.h, theme, state);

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

function drawGoal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  theme: Theme,
  state: FrameState,
) {
  const px = Math.round(x);
  const py = Math.round(y);
  const pulse = state.reduced ? 0.85 : 0.65 + 0.35 * (0.5 + 0.5 * Math.sin(state.clock * 5));
  ctx.fillStyle = "#07040E";
  ctx.fillRect(px + 3, py + 4, w, h);
  ctx.fillStyle = theme.doorFrame;
  ctx.fillRect(px, py, w, h);
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.fillStyle = theme.doorGlow;
  ctx.fillRect(px + 3, py + 3, w - 6, h - 3);
  ctx.restore();
  ctx.fillStyle = CREAM;
  ctx.fillRect(px + Math.floor(w / 2) - 1, py + 12, 2, 10);
  ctx.fillRect(px + Math.floor(w / 2) - 4, py + 14, 8, 2);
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
  const frac = `${state.levelIndex + 1}/3`;
  drawTextShadowed(ctx, frac, VIEW_W - 8 - textWidth(frac, 1), 6, CREAM, 1);
  const got = `${state.collected}/${level.pickups.length}`;
  drawTextShadowed(ctx, got, VIEW_W - 8 - textWidth(got, 1), 16, GOLD, 1);
  drawTextCentered(ctx, level.company, VIEW_W / 2, 6, CREAM, 1, true);
  if (state.earned.length) drawChips(ctx, state.earned, 20);

  const progress = Math.max(0, Math.min(1, state.player.x / level.goal.x));
  ctx.fillStyle = "#07040E";
  ctx.fillRect(0, VIEW_H - 3, VIEW_W, 3);
  ctx.fillStyle = level.theme.accent;
  ctx.fillRect(0, VIEW_H - 3, Math.round(VIEW_W * progress), 3);
}

function drawBanner(ctx: CanvasRenderingContext2D, state: FrameState) {
  if (state.introT > 2.5) return;
  const level = LEVELS[state.levelIndex];
  const alpha = !state.reduced && state.introT > 2 ? 1 - (state.introT - 2) / 0.5 : 1;
  ctx.save();
  ctx.globalAlpha = Math.max(0, alpha);
  panel(ctx, 46, 52, 292, 58, level.theme.accent);
  drawTextCentered(ctx, level.company, VIEW_W / 2, 58, GOLD, 1);
  drawTextCentered(ctx, level.role, VIEW_W / 2, 70, CREAM, 1);
  drawTextCentered(ctx, level.blurb, VIEW_W / 2, 84, MUTED, 1);
  ctx.restore();
}

function drawLevelUp(ctx: CanvasRenderingContext2D, state: FrameState) {
  const level = LEVELS[state.levelIndex];
  ctx.fillStyle = "rgba(8,6,14,0.82)";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const panelY = state.earned.length > 3 ? 56 : 64;
  if (!state.reduced) {
    const bob = Math.sin(state.decor * 3) * 1;
    drawMatty(ctx, VIEW_W / 2, panelY + bob, "win", 0, 1, false);
  } else {
    drawMatty(ctx, VIEW_W / 2, panelY, "win", 0, 1, false);
  }
  const h = 174 - panelY;
  panel(ctx, 22, panelY, 340, h, level.theme.accent);
  let y = panelY + 6;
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
    for (const line of wrapText(skill.detail, 280, 1)) {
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
  drawMatty(ctx, 64, 156, "win", 0, 1, false);
  panel(ctx, 108, 18, 256, 150, GOLD);
  drawTextCentered(ctx, "SHIPPED", 236, 38, GOLD, 2, true);
  drawTextCentered(ctx, "You shipped it.", 236, 60, CREAM, 1);
  drawTextCentered(ctx, "Three companies. Six skills.", 236, 72, MUTED, 1);
  let y = 90;
  for (const skill of state.earned) {
    drawSkillIcon(ctx, skill.id, 124, y - 1);
    drawText(ctx, skill.name, 138, y, CREAM, 1);
    y += 12;
  }
  drawPixelButton(ctx, GO_BAND.end, "Again");
}

export const GO_BAND = {
  title: { y: 88, w: 84, h: 28 },
  levelup: { y: 182, w: 148, h: 26 },
  end: { y: 182, w: 112, h: 26 },
};

function drawPixelButton(
  ctx: CanvasRenderingContext2D,
  band: { y: number; w: number; h: number },
  label: string,
) {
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
  const scale = label.length > 9 ? 1 : 2;
  const textY = y + Math.floor((band.h - 7 * scale) / 2);
  drawTextCentered(ctx, label, VIEW_W / 2, textY, "#062812", scale);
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
  if (state.mode === "end") drawEnd(ctx, state);
}
