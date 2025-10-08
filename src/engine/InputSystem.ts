import { Vec2 } from './types';

// Listens for keyboard input and provides the current movement direction.
export class InputSystem {
    private moveState = {
        up: false,
        down: false,
        left: false,
        right: false,
    };
    // Added the pause flag from the new feature set
    private pauseJustPressed = false;

    constructor() {
        // We bind the event handlers to 'this' instance to ensure they
        // have the correct context when called by the browser.
        window.addEventListener('keydown', this.handleKeyDown.bind(this));
        window.addEventListener('keyup', this.handleKeyUp.bind(this));
        console.log("Input System initialized.");
    }

    public destroy() {
        window.removeEventListener('keydown', this.handleKeyDown.bind(this));
        window.removeEventListener('keyup', this.handleKeyUp.bind(this));
        console.log("Input System destroyed.");
    }

    private handleKeyDown(e: KeyboardEvent) {
        if (e.repeat) return;

        // Prevent default browser actions for game keys, now including Space
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd', ' '].includes(e.key)) {
            e.preventDefault();
        }

        // Handle movement state
        switch (e.key.toLowerCase()) {
            case 'arrowup':
            case 'w':
                this.moveState.up = true;
                break;
            case 'arrowdown':
            case 's':
                this.moveState.down = true;
                break;
            case 'arrowleft':
            case 'a':
                this.moveState.left = true;
                break;
            case 'arrowright':
            case 'd':
                this.moveState.right = true;
                break;
        }

        // Handle pause state, now listening for Space (' ') and Escape
        if (e.key === ' ' || e.key === 'Escape') {
            this.pauseJustPressed = true;
        }
    }

    private handleKeyUp(e: KeyboardEvent) {
        switch (e.key.toLowerCase()) {
            case 'arrowup':
            case 'w':
                this.moveState.up = false;
                break;
            case 'arrowdown':
            case 's':
                this.moveState.down = false;
                break;
            case 'arrowleft':
            case 'a':
                this.moveState.left = false;
                break;
            case 'arrowright':
            case 'd':
                this.moveState.right = false;
                break;
        }
    }

    // New method for checking pause input
    public getPauseInput(): boolean {
        if (this.pauseJustPressed) {
            this.pauseJustPressed = false; // Reset after it's been read
            return true;
        }
        return false;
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

