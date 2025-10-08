import { Bullet, Vec2 } from './types';
import * as C from '@/utils/constants';
import { nanoid } from 'nanoid';

export class BulletSystem {
    public bullets: Bullet[] = [];

    public update(dt: number, canvasWidth: number, canvasHeight: number) {
        this.bullets = this.bullets.filter(bullet => {
            bullet.pos.x += bullet.vel.x * dt;
            bullet.pos.y += bullet.vel.y * dt;
            // Remove bullet if it goes off-screen
            return bullet.pos.x > 0 && bullet.pos.x < canvasWidth &&
                   bullet.pos.y > 0 && bullet.pos.y < canvasHeight;
        });
    }

    // This is the new method for spawning a single bullet
    public spawnBullet(pos: Vec2, vel: Vec2) {
        const newBullet: Bullet = {
            id: nanoid(),
            pos: { ...pos },
            vel: { ...vel },
            radius: C.BULLET_RADIUS,
        };
        this.bullets.push(newBullet);
    }

    public spawnRadialBurst(center: Vec2, count: number) {
        const angleStep = (Math.PI * 2) / count;
        for (let i = 0; i < count; i++) {
            const angle = i * angleStep;
            const vel = {
                x: Math.cos(angle) * C.BULLET_SPEED,
                y: Math.sin(angle) * C.BULLET_SPEED,
            };
            this.spawnBullet(center, vel);
        }
    }

    public render(ctx: CanvasRenderingContext2D) {
        ctx.fillStyle = '#FFFF00'; // Yellow bullets
        for (const bullet of this.bullets) {
            ctx.beginPath();
            ctx.arc(bullet.pos.x, bullet.pos.y, bullet.radius, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}

