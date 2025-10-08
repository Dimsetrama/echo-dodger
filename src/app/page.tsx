"use client";

import GameCanvas from "@/components/GameCanvas";
import HUD from "@/components/HUD";
import { useState, useCallback } from "react";

type GameState = 'menu' | 'playing' | 'gameOver';

export default function Home() {
  const [gameState, setGameState] = useState<GameState>('menu');
  const [gameId, setGameId] = useState(1);
  const [survivalTime, setSurvivalTime] = useState(0);

  const handleGameOver = useCallback(() => {
    setGameState('gameOver');
  }, []);

  const startGame = () => {
    setSurvivalTime(0);
    setGameState('playing');
    setGameId(prevId => prevId + 1);
  };

  const handleStatsUpdate = useCallback((stats: { time: number }) => {
    setSurvivalTime(stats.time);
  }, []);

  return (
    <main className="h-screen w-screen bg-black text-white">
      {/* The HUD is rendered at the top level to prevent it from being hidden */}
      <HUD time={survivalTime} isPlaying={gameState === 'playing'} />

      <div className="relative w-full h-full flex flex-col items-center justify-center">
        {/* The Game container */}
        {gameState === 'playing' && (
          <div className="relative w-full max-w-5xl aspect-video">
            <GameCanvas 
              key={gameId} 
              onGameOver={handleGameOver}
              onStatsUpdate={handleStatsUpdate}
            />
          </div>
        )}
      
        {/* --- POP-UP OVERLAYS --- */}
        {gameState === 'menu' && (
          <div className="fixed inset-0 flex flex-col items-center justify-center bg-black bg-opacity-75 z-20">
            <h1 className="text-5xl md:text-6xl font-bold mb-4">Echo Dodger</h1>
            <p className="text-xl text-gray-300 mb-8">Your best run becomes your worst enemy.</p>
            <button
              onClick={startGame}
              className="px-8 py-3 text-2xl font-bold bg-teal-500 text-white rounded-lg hover:bg-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-300 transform hover:scale-105 transition-transform"
            >
              Start Game
            </button>
            <p className="mt-8 text-lg text-gray-400">Use Arrow Keys or WASD to move.</p>
          </div>
        )}

        {gameState === 'gameOver' && (
          <div className="fixed inset-0 flex flex-col items-center justify-center bg-black bg-opacity-75 z-20">
            <h2 className="text-5xl md:text-6xl font-bold text-red-500 animate-pulse">
              Game Over
            </h2>
            <p className="text-2xl mt-4">You survived for {survivalTime.toFixed(2)} seconds</p>
            <button
              onClick={startGame}
              className="mt-6 px-8 py-3 text-xl font-bold bg-teal-500 text-white rounded-lg hover:bg-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-300 transform hover:scale-105 transition-transform"
            >
              Restart
            </button>
          </div>
        )}
      </div>
    </main>
  );
}

