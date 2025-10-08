export type Vec2 = { x: number; y: number };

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

// We add a new 'telling' state for the echo's homing warning
export type EchoState = 'spawning' | 'telling' | 'shadowing' | 'homing';

export interface Echo {
  id: string;
  spawnTick: number;
  state: EchoState;
  pos: Vec2;
  path: RecordedSample[];
  pathIndex: number;
  spawnAnimTimer?: number;
}

export interface Bullet {
  id: string;
  pos: Vec2;
  vel: Vec2;
  radius: number;
}

// A new type for visual effects like explosions
export interface Effect {
  id: string;
  pos: Vec2;
  radius: number;
  life: number; // in seconds
  maxLife: number;
}

