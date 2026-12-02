import { clampToFinish, crossedFinish } from "./finish";
import { LEVELS } from "./levels";
import { render, type FrameState } from "./present";
import { bakeParallax, bakeSky } from "./scenery";
import type { HazardDef, Mode, Mover, PlatformDef, Pose, Skill } from "./types";
import {
  COYOTE,
  GRAVITY,
  JUMP_BUFFER,
  JUMP_V,
  MAX_FALL,
  PLAYER_H,
  PLAYER_W,
  RUN_SPEED,
  VIEW_H,
  VIEW_W,
} from "./types";

const BEST_KEY = "career-run-best";

type RuntimePlatform = PlatformDef & {
  baseX: number;
  baseY: number;
  prevX: number;
  prevY: number;
};

export type Input = { jump: boolean };

export type ModeInfo = { mode: Mode; announcement: string };

type Player = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  grounded: boolean;
  coyote: number;
  jumpBuffer: number;
  iframe: number;
  riding: RuntimePlatform | null;
  checkpoint: { x: number; y: number };
  pose: Pose;
  frame: number;
  anim: number;
};

export type GameApi = {
  setInput: (input: Input) => void;
  setReducedMotion: (value: boolean) => void;
  setActive: (value: boolean) => void;
  start: () => void;
  advance: () => void;
  frame: (now: number) => void;
  destroy: () => void;
};

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function wave(m: Mover, time: number) {
  const amp = Math.abs(m.range);
  const period = (amp * 2) / Math.max(1, m.speed);
  let t = (time + m.phase) % period;
  if (t < 0) t += period;
  const half = period / 2;
  if (t <= half) return (t / half) * amp;
  return (1 - (t - half) / half) * amp;
}

function overlaps(a: { x: number; y: number; w: number; h: number }, b: { x: number; y: number; w: number; h: number }) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function createGame(
  canvas: HTMLCanvasElement,
  opts: { reducedMotion: boolean; onMode: (info: ModeInfo) => void },
): GameApi {
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) throw new Error("Canvas is not available");
  canvas.width = VIEW_W;
  canvas.height = VIEW_H;

  let destroyed = false;
  let reduced = opts.reducedMotion;
  let active = true;
  let mode: Mode = "title";
  let levelIndex = 0;
  let clock = 0;
  let decor = 0;
  let introT = 0;
  let flash = 0;
  let shake = 0;
  let modeTimer = 10;
  let jumpLock = false;
  let prevJump = false;
  let last = 0;
  let camX = 0;
  let earned: Skill[] = [];
  let collected: boolean[] = [];
  let committed = 0;
  let shownScore = 0;
  let picked = 0;
  let gleam = 0;
  let popups: { x: number; y: number; life: number; text: string }[] = [];
  let audioCtx: AudioContext | null = null;
  let best = 0;
  try {
    best = Math.max(0, Number(sessionStorage.getItem(BEST_KEY)) || 0);
  } catch {
    best = 0;
  }
  let platforms: RuntimePlatform[] = [];
  let layers: FrameState["layers"] = null;
  const input: Input = { jump: false };

  let player: Player = {
    x: 40,
    y: 154,
    vx: 0,
    vy: 0,
    facing: 1,
    grounded: false,
    coyote: 0,
    jumpBuffer: 0,
    iframe: 0,
    riding: null,
    checkpoint: { x: 40, y: 154 },
    pose: "idle",
    frame: 0,
    anim: 0,
  };

  function announce() {
    const level = LEVELS[levelIndex];
    let announcement = "Career Run. Press Play. Tap to jump.";
    if (mode === "play") announcement = `Level ${levelIndex + 1} of 3. ${level.company}. ${level.role}.`;
    if (mode === "levelup") {
      announcement = `Job cleared. ${level.company}. ${level.role}. ${level.period}.`;
    }
    if (mode === "over") announcement = `Game over. Score ${scoreNow()}. Best ${best}.`;
    if (mode === "end") announcement = `Career clear. Score ${scoreNow()}. Best ${best}.`;
    opts.onMode({ mode, announcement });
  }

  function loadLevel() {
    const level = LEVELS[levelIndex];
    platforms = level.platforms.map((p) => ({
      ...p,
      baseX: p.x,
      baseY: p.y,
      prevX: p.x,
      prevY: p.y,
    }));
    collected = level.pickups.map(() => false);
    picked = 0;
    popups = [];
    gleam = 0;
    player = {
      x: level.spawn.x,
      y: level.spawn.y,
      vx: 0,
      vy: 0,
      facing: 1,
      grounded: false,
      coyote: 0,
      jumpBuffer: 0,
      iframe: 0.4,
      riding: null,
      checkpoint: { x: level.spawn.x, y: level.spawn.y },
      pose: "idle",
      frame: 0,
      anim: 0,
    };
    camX = 0;
    shake = 0;
    flash = 0;
    introT = 0;
    layers = {
      sky: bakeSky(level.theme),
      far: bakeParallax(level, true),
      mid: bakeParallax(level, false),
    };
  }

  function levelPoints() {
    const origin = LEVELS[levelIndex]?.spawn.x ?? 0;
    return picked * 100 + Math.floor(Math.max(0, player.x - origin) / 5);
  }

  function scoreNow() {
    if (mode !== "play") return shownScore;
    return committed + levelPoints();
  }

  function noteScore(score = mode === "play" ? committed + levelPoints() : shownScore) {
    if (score <= best) return;
    best = score;
    try {
      sessionStorage.setItem(BEST_KEY, String(best));
    } catch {
      /* session storage can be blocked */
    }
  }

  function gameOver() {
    if (mode !== "play") return;
    shownScore = committed + levelPoints();
    noteScore(shownScore);
    mode = "over";
    modeTimer = 0;
    announce();
  }

  function playCoin() {
    try {
      const Ctx = window.AudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === "suspended") void audioCtx.resume();
      const t = audioCtx.currentTime;
      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.05, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      gain.connect(audioCtx.destination);
      const osc = audioCtx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, t);
      osc.frequency.setValueAtTime(1320, t + 0.07);
      osc.connect(gain);
      osc.start(t);
      osc.stop(t + 0.24);
    } catch {
      /* audio can be blocked */
    }
  }

  function winLevel() {
    const level = LEVELS[levelIndex];
    for (const skill of level.skills) {
      if (!earned.some((have) => have.id === skill.id)) earned.push(skill);
    }
    shownScore = committed + levelPoints();
    committed = shownScore;
    picked = 0;
    noteScore(shownScore);
    mode = levelIndex === LEVELS.length - 1 ? "end" : "levelup";
    modeTimer = 0;
    announce();
  }

  function beginPlaying() {
    levelIndex = 0;
    earned = [];
    committed = 0;
    shownScore = 0;
    picked = 0;
    loadLevel();
    mode = "play";
    jumpLock = true;
    modeTimer = 0;
    introT = 0;
    announce();
  }

  function advance() {
    if (mode === "levelup") {
      if (levelIndex < LEVELS.length - 1) {
        levelIndex += 1;
        loadLevel();
        mode = "play";
        jumpLock = true;
        modeTimer = 0;
        announce();
      } else {
        mode = "end";
        modeTimer = 0;
        announce();
      }
      return;
    }
    if (mode === "over") {
      beginPlaying();
      return;
    }
    if (mode === "title" || mode === "end") beginPlaying();
  }

  function body() {
    return { x: player.x, y: player.y, w: PLAYER_W, h: PLAYER_H };
  }

  function hazardBox(hz: HazardDef, time: number) {
    let x = hz.x;
    let y = hz.y;
    if (hz.patrol) {
      const w = wave(hz.patrol, time);
      if (hz.patrol.axis === "x") x += w;
      else y -= w;
    }
    return { x, y, w: hz.w, h: hz.h };
  }

  function resolveX(prevX: number) {
    for (const p of platforms) {
      if (p.style !== "ground") continue;
      if (!overlaps(body(), p)) continue;
      if (player.y + PLAYER_H <= p.y + 3) continue;
      if (prevX + PLAYER_W <= p.x + 0.8) player.x = p.x - PLAYER_W - 0.05;
      else if (prevX >= p.x + p.w - 0.8) player.x = p.x + p.w + 0.05;
      else {
        const pushLeft = player.x + PLAYER_W / 2 < p.x + p.w / 2;
        player.x = pushLeft ? p.x - PLAYER_W - 0.05 : p.x + p.w + 0.05;
      }
      player.vx = 0;
    }
  }

  function resolveY(prevY: number) {
    const goingDown = player.y >= prevY - 0.001;
    if (goingDown) {
      let landed: RuntimePlatform | null = null;
      for (const p of platforms) {
        if (player.x + PLAYER_W <= p.x || player.x >= p.x + p.w) continue;
        const prevBottom = prevY + PLAYER_H;
        if (prevBottom <= p.y + 2 && player.y + PLAYER_H >= p.y) {
          if (!landed || p.y < landed.y) landed = p;
        }
      }
      if (landed) {
        player.y = landed.y - PLAYER_H - 0.04;
        player.vy = 0;
        player.grounded = true;
        player.riding = landed;
      }
      return;
    }
    for (const p of platforms) {
      if (p.style !== "ground") continue;
      if (player.x + PLAYER_W <= p.x || player.x >= p.x + p.w) continue;
      const bottom = p.y + p.h;
      if (prevY >= bottom - 1 && player.y < bottom && player.y + PLAYER_H > p.y) {
        player.y = bottom + 0.05;
        player.vy = 0;
        break;
      }
    }
  }

  function step(dt: number) {
    const level = LEVELS[levelIndex];
    clock += dt;
    introT += dt;
    if (player.iframe > 0) player.iframe -= dt;
    if (shake > 0) shake = Math.max(0, shake - dt);
    if (flash > 0) flash = Math.max(0, flash - dt);
    if (gleam > 0) gleam = Math.max(0, gleam - dt);
    for (const pop of popups) {
      pop.life -= dt;
      if (!reduced) pop.y -= 22 * dt;
    }
    popups = popups.filter((pop) => pop.life > 0);

    for (const p of platforms) {
      p.prevX = p.x;
      p.prevY = p.y;
      if (!p.mover || reduced) {
        p.x = p.baseX;
        p.y = p.baseY;
        continue;
      }
      const amount = wave(p.mover, clock);
      p.x = p.mover.axis === "x" ? p.baseX + amount : p.baseX;
      p.y = p.mover.axis === "y" ? p.baseY - amount : p.baseY;
    }

    if (player.riding) {
      player.x += player.riding.x - player.riding.prevX;
      const dy = player.riding.y - player.riding.prevY;
      if (dy < 0) player.y += dy;
    }

    const pressed = input.jump && !prevJump;
    prevJump = input.jump;
    if (jumpLock) {
      if (!input.jump) jumpLock = false;
    } else if (pressed) player.jumpBuffer = JUMP_BUFFER;
    else player.jumpBuffer -= dt;

    const wasGrounded = player.grounded;
    if (wasGrounded) player.coyote = COYOTE;
    else player.coyote -= dt;

    player.vx = RUN_SPEED;
    player.facing = 1;

    const prevX = player.x;
    player.x += player.vx * dt;
    resolveX(prevX);
    player.x = clamp(player.x, 0, level.width - PLAYER_W);
    player.x = clampToFinish(player.x, PLAYER_W, level.goal.x);

    const canJump = wasGrounded || player.coyote > 0;
    const jumped = !jumpLock && player.jumpBuffer > 0 && canJump;
    if (jumped) {
      player.vy = JUMP_V;
      player.jumpBuffer = 0;
      player.coyote = 0;
      player.grounded = false;
      player.riding = null;
    }
    player.grounded = false;
    player.riding = null;
    if (!jumped && !wasGrounded) player.vy = Math.min(MAX_FALL, player.vy + GRAVITY * dt);
    if (!jumped && wasGrounded) player.vy = 0;

    const prevY = player.y;
    if (wasGrounded && !jumped) player.y += 4;
    else player.y += player.vy * dt;
    resolveY(wasGrounded && !jumped ? prevY : prevY);
    if (wasGrounded && !jumped && !player.grounded) player.y = prevY;

    if (!player.grounded && player.vy < 0) player.pose = "jump";
    else if (!player.grounded) player.pose = "fall";
    else if (Math.abs(player.vx) > 18) player.pose = "run";
    else player.pose = "idle";
    player.anim += dt;
    player.frame = player.pose === "run" ? Math.floor(player.anim / 0.09) % 4 : 0;

    const maxCam = Math.max(0, level.width - VIEW_W);
    const target = clamp(player.x + PLAYER_W / 2 - VIEW_W * 0.36, 0, maxCam);
    camX = reduced ? target : camX + (target - camX) * (1 - Math.pow(0.0015, dt));

    if (player.grounded) {
      for (const mark of level.checkpoints) {
        if (mark > player.checkpoint.x && player.x >= mark) player.checkpoint = { x: mark, y: player.y };
      }
    }

    level.pickups.forEach((pk, i) => {
      if (collected[i]) return;
      if (overlaps(body(), { x: pk.x, y: pk.y, w: 16, h: 16 })) {
        collected[i] = true;
        picked += 1;
        popups.push({ x: pk.x + 8, y: pk.y - 2, life: 0.75, text: "+100" });
        gleam = 0.2;
        playCoin();
      }
    });

    if (crossedFinish(player.x, PLAYER_W, level.goal.x)) {
      winLevel();
      return;
    }

    for (const hz of level.hazards) {
      const box = hazardBox(hz, clock);
      const inset = 2;
      const shrunk = { x: box.x + inset, y: box.y + inset, w: box.w - inset * 2, h: box.h - inset * 2 };
      if (shrunk.w > 0 && shrunk.h > 0 && overlaps(body(), shrunk)) {
        gameOver();
        return;
      }
    }

    if (player.y > VIEW_H + 24) {
      gameOver();
      return;
    }
    noteScore();
  }

  function frameOf(): FrameState {
    const level = LEVELS[levelIndex];
    return {
      mode,
      levelIndex,
      camX,
      clock,
      decor,
      reduced,
      introT,
      flash,
      gleam,
      shake,
      earned,
      popups: popups.map((pop) => ({ ...pop })),
      collected: collected.filter(Boolean).length,
      score: scoreNow(),
      best,
      player: {
        x: player.x,
        y: player.y,
        w: PLAYER_W,
        h: PLAYER_H,
        pose: mode === "end" ? "win" : player.pose,
        frame: player.frame,
        facing: player.facing,
        iframe: player.iframe,
        grounded: player.grounded,
      },
      platforms: platforms.map((p) => ({ x: p.x, y: p.y, w: p.w, h: p.h, style: p.style })),
      hazards: level.hazards.map((hz) => ({ ...hazardBox(hz, clock), kind: hz.kind, tint: hz.tint })),
      pickups: level.pickups.map((pk, i) => ({ x: pk.x, y: pk.y, kind: pk.kind, taken: collected[i] })),
      layers,
    };
  }

  loadLevel();

  const api: GameApi = {
    setInput(next) {
      input.jump = next.jump;
    },
    setReducedMotion(value) {
      reduced = value;
    },
    setActive(value) {
      active = value;
    },
    start() {
      if (mode === "title" || mode === "end") beginPlaying();
    },
    advance,
    frame(now) {
      if (destroyed) return;
      if (!last) {
        last = now;
        render(ctx, frameOf());
        return;
      }
      const dt = Math.min(0.034, (now - last) / 1000);
      last = now;
      if (!active || document.hidden) return;
      if (!reduced) decor += dt;
      if (mode === "play") step(dt);
      else {
        modeTimer += dt;
        const pressed = input.jump && !prevJump;
        prevJump = input.jump;
        if (jumpLock && !input.jump) jumpLock = false;
        if (pressed && !jumpLock && modeTimer > 0.4) advance();
      }
      render(ctx, frameOf());
    },
    destroy() {
      destroyed = true;
    },
  };

  return api;
}
