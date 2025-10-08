import { Vec2 } from './types';

// Listens for keyboard input and provides the current movement direction.
export class InputSystem {
    private moveState = {
        up: false,
        down: false,
        left: false,
        right: false,
    };

    constructor() {
        // We bind the event handlers to 'this' instance to ensure they
        // have the correct context when called by the browser.
        window.addEventListener('keydown', this.handleKeyDown.bind(this));
        window.addEventListener('keyup', this.handleKeyUp.bind(this));
        console.log("Input System initialized.");
    }

    // 1. Added the destroy method to clean up event listeners
    public destroy() {
        window.removeEventListener('keydown', this.handleKeyDown.bind(this));
        window.removeEventListener('keyup', this.handleKeyUp.bind(this));
        console.log("Input System destroyed.");
    }

    private handleKeyDown(e: KeyboardEvent) {
        if (e.repeat) return;
        switch (e.key) {
            case 'ArrowUp':
            case 'w':
                this.moveState.up = true;
                break;
            case 'ArrowDown':
            case 's':
                this.moveState.down = true;
                break;
            case 'ArrowLeft':
            case 'a':
                this.moveState.left = true;
                break;
            case 'ArrowRight':
            case 'd':
                this.moveState.right = true;
                break;
        }
    }

    private handleKeyUp(e: KeyboardEvent) {
        switch (e.key) {
            case 'ArrowUp':
            case 'w':
                this.moveState.up = false;
                break;
            case 'ArrowDown':
            case 's':
                this.moveState.down = false;
                break;
            case 'ArrowLeft':
            case 'a':
                this.moveState.left = false;
                break;
            case 'ArrowRight':
            case 'd':
                this.moveState.right = false;
                break;
        }
    }

    // Calculates a normalized direction vector from the current state.
    public getMovementDirection(): Vec2 {
        let x = 0;
        let y = 0;

        if (this.moveState.up) y -= 1;
        if (this.moveState.down) y += 1;
        if (this.moveState.left) x -= 1;
        if (this.moveState.right) x += 1;

        // Normalize the vector to prevent faster diagonal movement
        const length = Math.sqrt(x * x + y * y);
        if (length > 0) {
            return { x: x / length, y: y / length };
        }

        return { x: 0, y: 0 };
    }
}

