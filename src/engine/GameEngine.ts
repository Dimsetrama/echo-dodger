import { BulletSystem } from './BulletSystem';
import { InputSystem } from './InputSystem';
import { EchoRecorder } from './Recorder';
import { Echo, Player, Vec2, Effect } from './types';
import * as C from '@/utils/constants';
import { nanoid } from 'nanoid';

export class GameEngine {
    private canvas: HTMLCanvasElement;
    private ctx: CanvasRenderingContext2D;
    private running = false;
    private lastRAF = 0;
    private accumulator = 0;
    private tick = 0;

    private onGameOver: () => void;
    private onStatsUpdate: (stats: { time: number }) => void;

    private input: InputSystem;
    private recorder: EchoRecorder;
    private bulletSystem: BulletSystem;

    private player: Player;
    private echoes: Echo[] = [];
    private effects: Effect[] = [];
    private screenShakeTimer = 0;
    private screenShakeIntensity = 0;

    private timeSinceLastEcho = 0;

    constructor(canvas: HTMLCanvasElement, onGameOver: () => void, onStatsUpdate: (stats: { time: number }) => void) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d')!;
        this.onGameOver = onGameOver;
        this.onStatsUpdate = onStatsUpdate;

        this.input = new InputSystem();
        this.recorder = new EchoRecorder(C.TICK_RATE * 20);
        this.bulletSystem = new BulletSystem();
        
        this.player = this.createPlayer();
    }

    private createPlayer(): Player {
        return {
            id: 'player',
            pos: { x: this.canvas.width / 2, y: this.canvas.height / 2 },
            vel: { x: 0, y: 0 },
            angle: -Math.PI / 2,
            radius: C.PLAYER_RADIUS,
            speed: C.PLAYER_SPEED,
            alive: true,
            deathAnimTimer: 0,
        };
    }

    public start() {
        if (this.running) return;
        this.running = true;
        this.lastRAF = performance.now();
        requestAnimationFrame(this.raf.bind(this));
    }

    public stop() {
        this.running = false;
        this.input.destroy();
    }

    private raf(now: number) {
        if (!this.running) return;

        const delta = (now - this.lastRAF) / 1000;
        this.lastRAF = now;
        this.accumulator += delta;

        const tickDuration = 1 / C.TICK_RATE;
        while (this.accumulator >= tickDuration) {
            this.updateTick(tickDuration);
            this.accumulator -= tickDuration;
            this.tick++;
        }
        
        this.render();
        requestAnimationFrame(this.raf.bind(this));
    }

    private updateTick(dt: number) {
        if (this.screenShakeTimer > 0) {
            this.screenShakeTimer -= dt;
        }

        this.updateEffects(dt);

        if (this.player.deathAnimTimer && this.player.deathAnimTimer > 0) {
            this.player.deathAnimTimer -= dt;
            if (this.player.deathAnimTimer <= 0) {
                this.stop();
                this.onGameOver();
            }
            return;
        }

        if (!this.player.alive) return;

        const moveDir = this.input.getMovementDirection();
        this.player.vel.x = moveDir.x * this.player.speed;
        this.player.vel.y = moveDir.y * this.player.speed;
        this.player.pos.x += this.player.vel.x * dt;
        this.player.pos.y += this.player.vel.y * dt;

        if (moveDir.x !== 0 || moveDir.y !== 0) {
            this.player.angle = Math.atan2(moveDir.y, moveDir.x);
        }

        this.clampToBounds(this.player.pos);
        this.recorder.record({
            tick: this.tick,
            x: this.player.pos.x,
            y: this.player.pos.y,
            dirX: moveDir.x,
            dirY: moveDir.y,
        });

        this.timeSinceLastEcho += dt;
        if (this.timeSinceLastEcho >= C.ECHO_INTERVAL) {
            this.spawnEcho();
            this.timeSinceLastEcho = 0;
        }
        
        this.updateEchoes(dt);
        this.bulletSystem.update(dt, this.canvas.width, this.canvas.height);
        this.checkCollisions();
        this.onStatsUpdate({ time: this.tick / C.TICK_RATE });
    }

    private updateEchoes(dt: number) {
        const playerPos = this.player.pos;
    
        this.echoes = this.echoes.filter(echo => {
            const ageTicks = this.tick - echo.spawnTick;
            return ageTicks / C.TICK_RATE < C.ECHO_TOTAL_LIFESPAN;
        });
    
        for (const echo of this.echoes) {
            const ageInSeconds = (this.tick - echo.spawnTick) / C.TICK_RATE;
    
            if (echo.state === 'spawning') {
                if (echo.spawnAnimTimer) {
                    echo.spawnAnimTimer -= dt;
                    if (echo.spawnAnimTimer <= 0) {
                        echo.state = 'shadowing';
                        this.bulletSystem.spawnRadialBurst(echo.pos, C.BULLETS_PER_ECHO);
                    }
                }
                continue;
            }

            if (echo.state === 'shadowing' && ageInSeconds >= C.ECHO_SHADOW_DURATION) {
                echo.state = 'telling';
            }

            if (echo.state === 'telling') {
                if (ageInSeconds >= C.ECHO_SHADOW_DURATION + 0.3) {
                    echo.state = 'homing';
                }
                continue;
            }
    
            if (echo.state === 'shadowing') {
                if (echo.pathIndex < echo.path.length - 1) {
                    echo.pathIndex++;
                }
                const targetSample = echo.path[echo.pathIndex];
                echo.pos.x = targetSample.x;
                echo.pos.y = targetSample.y;
            } else if (echo.state === 'homing') {
                const dirX = playerPos.x - echo.pos.x;
                const dirY = playerPos.y - echo.pos.y;
                const dist = Math.sqrt(dirX * dirX + dirY * dirY);
    
                if (dist > 1) {
                    const normX = dirX / dist;
                    const normY = dirY / dist;
                    echo.pos.x += normX * C.ECHO_HOMING_SPEED * dt;
                    echo.pos.y += normY * C.ECHO_HOMING_SPEED * dt;
                }
            }
        }
    }
    
    private spawnEcho() {
        const path = this.recorder.getLastNSeconds(C.ECHO_SHADOW_DURATION);
        if (path.length === 0) return;

        const newEcho: Echo = {
            id: nanoid(),
            spawnTick: this.tick,
            state: 'spawning',
            pos: { x: path[0].x, y: path[0].y },
            path: path,
            pathIndex: 0,
            spawnAnimTimer: 0.5,
        };
        this.echoes.push(newEcho);
    }

    private checkCollisions() {
        if (!this.player.alive) return;

        for (const echo of this.echoes) {
            if (echo.state === 'spawning' || echo.state === 'telling') continue;
            if (this.isCircleCollision(this.player.pos, this.player.radius, echo.pos, C.ECHO_RADIUS)) {
                this.gameOver();
                return;
            }
        }

        for (let i = this.bulletSystem.bullets.length - 1; i >= 0; i--) {
            const bullet = this.bulletSystem.bullets[i];
            if (this.isCircleCollision(this.player.pos, this.player.radius, bullet.pos, C.BULLET_RADIUS)) {
                this.spawnExplosion(bullet.pos);
                this.bulletSystem.bullets.splice(i, 1);
                this.gameOver();
                return;
            }
        }
    }
    
    private gameOver() {
        if (this.player.alive) {
            this.player.alive = false;
            this.player.deathAnimTimer = 1.5;
            this.screenShakeTimer = 0.2;
            this.screenShakeIntensity = 10;
        }
    }

    private spawnExplosion(pos: Vec2) {
        const newEffect: Effect = {
            id: nanoid(),
            pos: pos,
            radius: 10,
            life: 0.2,
            maxLife: 0.2
        };
        this.effects.push(newEffect);
    }

    private updateEffects(dt: number) {
        for (let i = this.effects.length - 1; i >= 0; i--) {
            const effect = this.effects[i];
            effect.life -= dt;
            if (effect.life <= 0) {
                this.effects.splice(i, 1);
            }
        }
    }

    private isCircleCollision(pos1: Vec2, r1: number, pos2: Vec2, r2: number) {
        const dx = pos1.x - pos2.x;
        const dy = pos1.y - pos2.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        return distance < r1 + r2;
    }

    private clampToBounds(pos: Vec2) {
        const radius = this.player.radius;
        pos.x = Math.max(radius, Math.min(this.canvas.width - radius, pos.x));
        pos.y = Math.max(radius, Math.min(this.canvas.height - radius, pos.y));
    }

    private render() {
        const ctx = this.ctx;
        ctx.save();
        if (this.screenShakeTimer > 0) {
            const dx = (Math.random() - 0.5) * this.screenShakeIntensity;
            const dy = (Math.random() - 0.5) * this.screenShakeIntensity;
            ctx.translate(dx, dy);
        }

        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.drawPlayer();
        this.drawEchoes();
        this.bulletSystem.render(ctx);
        this.drawEffects();

        ctx.restore();
    }

    private drawEffects() {
        const ctx = this.ctx;
        for (const effect of this.effects) {
            const lifePercent = effect.life / effect.maxLife;
            ctx.beginPath();
            ctx.arc(effect.pos.x, effect.pos.y, effect.radius * (1 - lifePercent), 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 255, 150, ${lifePercent})`;
            ctx.fill();
        }
    }
    
    private drawPlayer() {
        if (this.player.deathAnimTimer && this.player.deathAnimTimer > 0) {
            if (Math.floor(this.tick / 6) % 2 !== 0) {
                return;
            }
        }

        const ctx = this.ctx;
        const { pos, radius, angle, alive } = this.player;
    
        ctx.save();
        ctx.translate(pos.x, pos.y);
        ctx.rotate(angle);
    
        if (alive && (this.player.vel.x !== 0 || this.player.vel.y !== 0)) {
            ctx.fillStyle = this.tick % 8 < 4 ? '#FFA500' : '#FFD700';
            ctx.beginPath();
            ctx.moveTo(-radius * 0.7, 0);
            ctx.lineTo(-radius * 1.5, radius * 0.5);
            ctx.lineTo(-radius * 1.5, -radius * 0.5);
            ctx.closePath();
            ctx.fill();
        }

        ctx.fillStyle = alive ? '#00FFFF' : '#FF5555';
        ctx.strokeStyle = alive ? '#FFFFFF' : '#FF0000';
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.moveTo(radius, 0);
        ctx.lineTo(-radius / 2, -radius / 1.5);
        ctx.lineTo(-radius / 2, radius / 1.5);
        ctx.closePath();
    
        ctx.fill();
        ctx.stroke();
    
        ctx.restore();
    }

    private drawEchoes() {
        const ctx = this.ctx;
        for (const echo of this.echoes) {
            if (echo.state === 'spawning') {
                if (Math.floor(this.tick / 4) % 2 !== 0) {
                    continue;
                }
            }

            if (echo.state === 'telling') {
                if (this.tick % 10 < 5) {
                    ctx.fillStyle = '#FFFFFF';
                    ctx.beginPath();
                    ctx.arc(echo.pos.x, echo.pos.y, C.ECHO_RADIUS + 4, 0, Math.PI * 2);
                    ctx.fill();
                }
            }

            const ageInSeconds = (this.tick - echo.spawnTick) / C.TICK_RATE;
            let opacity = 1.0;
    
            const fadeDuration = 1.0;
            const timeToFade = C.ECHO_TOTAL_LIFESPAN - ageInSeconds;
            if (timeToFade < fadeDuration) {
                opacity = Math.max(0, timeToFade / fadeDuration);
            }
    
            ctx.beginPath();
            ctx.arc(echo.pos.x, echo.pos.y, C.ECHO_RADIUS, 0, Math.PI * 2);

            if (echo.state === 'spawning') {
                ctx.fillStyle = `rgba(255, 100, 100, 0.7)`;
            } else {
                ctx.fillStyle = `rgba(255, 0, 0, ${0.5 * opacity})`;
            }
            ctx.fill();
        }
    }
}

