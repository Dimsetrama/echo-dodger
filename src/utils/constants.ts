// Game settings
export const TICK_RATE = 60; // 60 updates per second

// Player settings
export const PLAYER_SPEED = 250; // pixels per second
export const PLAYER_RADIUS = 15; // pixels

// Echo settings
export const ECHO_INTERVAL = 3; // seconds between spawns
export const ECHO_SHADOW_DURATION = 3; // seconds echo follows the recorded path
export const ECHO_HOMING_DURATION = 7; // seconds echo chases the player
export const ECHO_TOTAL_LIFESPAN = ECHO_SHADOW_DURATION + ECHO_HOMING_DURATION; // Total lifespan is 10 seconds
export const ECHO_RADIUS = 18; // pixels
// Increased from 120 to 160 for a greater challenge
export const ECHO_HOMING_SPEED = 160; // pixels per second when chasing

// Bullet settings
export const BULLET_SPEED = 150; // pixels per second
export const BULLET_RADIUS = 5; // pixels
export const BULLETS_PER_ECHO = 8; // number of bullets in a radial burst