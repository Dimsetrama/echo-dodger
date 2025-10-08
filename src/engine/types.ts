export type Vec2 = { x: number; y: number };

// A new type to manage the game's overall state
export type GamePhase = 'countdown' | 'playing' | 'paused' | 'gameOver';

export interface Player {
  id: string;
  pos: Vec2;
  vel: Vec2;
  angle: number;
  radius: number;
  speed: number;
  alive: boolean;
  deathAnimTimer?: number;
}

export type RecordedSample = {
  tick: number;
  x: number;
  y: number;
  dirX: number;
  dirY: number;
};

export type EchoState = 'spawning' | 'telling' | 'shadowing' | 'homing' | 'dashing';

export type EchoType = 'burst' | 'dasher' | 'spiral';

export interface Echo {
  id: string;
  type: EchoType;
  spawnTick: number;
  state: EchoState;
  pos: Vec2;
  path: RecordedSample[];
  pathIndex: number;
  spawnAnimTimer?: number;
  dashTarget?: Vec2;
  spiralAngle?: number;
  fireCooldown?: number;
}

export interface Bullet {
  id: string;
  pos: Vec2;
  vel: Vec2;
  radius: number;
}

export interface Effect {
  id: string;
  pos: Vec2;
  radius: number;
  life: number;
  maxLife: number;
}

export interface Star {
  pos: Vec2;
  vel: Vec2;
  radius: number;
}

