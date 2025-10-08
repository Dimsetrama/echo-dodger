"use client";

import { useEffect, useRef } from "react";
import { GameEngine } from "@/engine/GameEngine";

interface GameCanvasProps {
    onGameOver: () => void;
    onStatsUpdate: (stats: { time: number }) => void;
}

export default function GameCanvas({ onGameOver, onStatsUpdate }: GameCanvasProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const gameEngineRef = useRef<GameEngine | null>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        gameEngineRef.current = new GameEngine(canvas, onGameOver, onStatsUpdate);
        gameEngineRef.current.start();

        return () => {
            gameEngineRef.current?.stop();
        };
    }, [onGameOver, onStatsUpdate]);

    return (
        <canvas
            ref={canvasRef}
            // Reverted to a normal block element. This will make the canvas visible again.
            className="w-full h-full"
            width={1280}
            height={720}
        />
    );
}