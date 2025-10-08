import { RecordedSample } from './types';
import { TICK_RATE } from '@/utils/constants';

export class EchoRecorder {
    private buffer: RecordedSample[];
    private head = 0;
    private size = 0;
    private capacity: number;

    constructor(capacityTicks = TICK_RATE * 20) { // Default to 20 seconds
        this.capacity = capacityTicks;
        this.buffer = new Array(capacityTicks).fill(null);
    }

    public record(sample: RecordedSample) {
        this.buffer[this.head] = sample;
        this.head = (this.head + 1) % this.capacity;
        if (this.size < this.capacity) {
            this.size++;
        }
    }

    // Gets the last N recorded samples.
    private getLastN(n: number): RecordedSample[] {
        if (n > this.size) n = this.size;
        const result: RecordedSample[] = [];
        for (let i = 0; i < n; i++) {
            const index = (this.head - 1 - i + this.capacity) % this.capacity;
            result.push(this.buffer[index]);
        }
        return result.reverse(); // Return in chronological order
    }

    // 2. Added the new 'getLastNSeconds' method
    // This converts seconds into ticks and calls the appropriate internal method.
    public getLastNSeconds(seconds: number): RecordedSample[] {
        const numTicks = Math.floor(seconds * TICK_RATE);
        return this.getLastN(numTicks);
    }
}