// Game settings
export const TICK_RATE = 60; // 60 updates per second

// --- New Starfield Settings ---
export const STAR_COUNT = 200;
export const STAR_MAX_SPEED = 20; // pixels per second

// Player settings
export const PLAYER_SPEED = 250; // pixels per second
export const PLAYER_RADIUS = 15; // pixels

// Echo settings
export const ECHO_INTERVAL = 5; // Spawning them a bit faster now
export const ECHO_SHADOW_DURATION = 3; // seconds echo follows the recorded path
export const ECHO_HOMING_DURATION = 7; // seconds echo chases the player
export const ECHO_TOTAL_LIFESPAN = ECHO_SHADOW_DURATION + ECHO_HOMING_DURATION; // Total lifespan is 10 seconds
export const ECHO_RADIUS = 18; // pixels for collision
export const ECHO_HOMING_SPEED = 190; // pixels per second when chasing

// --- New Echo Type Settings ---
// Dasher
export const DASHER_SPEED = 1000; // Very fast dash

// Spiral
export const SPIRAL_HOMING_SPEED = 50; // Moves slowly while firing
export const SPIRAL_BULLET_SPEED = 120;
export const SPIRAL_FIRE_RATE = 0.1; // seconds between shots

// Bullet settings
export const BULLET_SPEED = 150; // pixels per second
export const BULLET_RADIUS = 5; // pixels
export const BURST_BULLET_COUNT = 8; // Renamed for clarity

