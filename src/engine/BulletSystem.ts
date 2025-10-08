import { Bullet, Vec2 } from './types';
import * as C from '@/utils/constants';
import { nanoid } from 'nanoid';

export class BulletSystem {
    public bullets: Bullet[] = [];
    private canvasWidth = 0;
    private canvasHeight = 0;

    // The constructor is now simpler
    constructor() {}

    // We pass dimensions to the update method
    public update(dt: number, canvasWidth: number, canvasHeight: number) {
        this.canvasWidth = canvasWidth;
        this.canvasHeight = canvasHeight;

        this.bullets = this.bullets.filter(bullet => {
            bullet.pos.x += bullet.vel.x * dt;
            bullet.pos.y += bullet.vel.y * dt;
            // Remove bullet if it goes off-screen
            return bullet.pos.x > 0 && bullet.pos.x < this.canvasWidth &&
                   bullet.pos.y > 0 && bullet.pos.y < this.canvasHeight;
        });
    }

    public spawnRadialBurst(center: Vec2, count: number) {
        const angleStep = (Math.PI * 2) / count;
        for (let i = 0; i < count; i++) {
            const angle = i * angleStep;
            const newBullet: Bullet = {
                id: nanoid(), // 1. Added the missing 'id'
                pos: { x: center.x, y: center.y },
                vel: {
                    x: Math.cos(angle) * C.BULLET_SPEED,
                    y: Math.sin(angle) * C.BULLET_SPEED,
                },
                radius: C.BULLET_RADIUS,
            };
            this.bullets.push(newBullet);
        }
    }

    // 2. Added the missing render method
    public render(ctx: CanvasRenderingContext2D) {
        ctx.fillStyle = '#FFFF00'; // Yellow bullets
        for (const bullet of this.bullets) {
            ctx.beginPath();
            ctx.arc(bullet.pos.x, bullet.pos.y, bullet.radius, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}

