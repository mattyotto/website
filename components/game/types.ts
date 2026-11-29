export const VIEW_W = 320;
export const VIEW_H = 320;
export const GROUND_Y = 250;
export const PLAYER_W = 12;
export const PLAYER_H = 22;
export const MAX_HEARTS = 4;

export const GRAVITY = 1760;
export const JUMP_V = -480;
export const MAX_FALL = 680;
export const RUN_SPEED = 164;
export const COYOTE = 0.1;
export const JUMP_BUFFER = 0.1;

/** About 17% slower than the fast pass. Jump still travels about 90px. */
export const MAX_JUMP_GAP = 52;
export const MAX_JUMP_UP = 30;

export type Mode = "title" | "play" | "levelup" | "over" | "end";

export type Mover = {
  axis: "x" | "y";
  range: number;
  speed: number;
  phase: number;
};

export type PlatformStyle = "ground" | "glass" | "board" | "card" | "swatch";

export type PlatformDef = {
  x: number;
  y: number;
  w: number;
  h: number;
  style: PlatformStyle;
  mover?: Mover;
};

export type HazardKind = "spike" | "chevron" | "pin" | "shape";

export type HazardDef = {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: HazardKind;
  patrol?: Mover;
  tint?: string;
};

export type PickupKind = "slide" | "pin" | "swatch";

export type PickupDef = {
  x: number;
  y: number;
  kind: PickupKind;
};

export type Skill = {
  id: string;
  name: string;
  tag: string;
  detail: string;
};

export type Theme = {
  id: string;
  skyTop: string;
  skyBot: string;
  stars: boolean;
  floorA: string;
  floorB: string;
  floorLine: string;
  pit: string;
  accent: string;
  accent2: string;
  doorFrame: string;
  doorGlow: string;
  groundTop: string;
  groundFront: string;
  groundSide: string;
  groundSpeck: string;
  stepTop: string;
  stepFront: string;
  stepSide: string;
  scenery: "towers" | "boards" | "studio";
};

export type LevelDef = {
  id: string;
  company: string;
  role: string;
  period: string;
  blurb: string;
  width: number;
  spawn: { x: number; y: number };
  goal: { x: number; y: number; w: number; h: number };
  checkpoints: number[];
  platforms: PlatformDef[];
  hazards: HazardDef[];
  pickups: PickupDef[];
  skills: Skill[];
  theme: Theme;
};

export type Rect = { x: number; y: number; w: number; h: number };

export type Pose = "idle" | "run" | "jump" | "fall" | "win";
