/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useCallback } from 'react';
import { GameCanvas } from './components/GameCanvas';
import { GameHeader } from './components/GameHeader';
import { TouchControls } from './components/TouchControls';
import { InstructionsPanel } from './components/InstructionsPanel';
import { StatsModal } from './components/StatsModal';
import { GameStats } from './types';

export default function App() {
  const [isMuted, setIsMuted] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isStatsOpen, setIsStatsOpen] = useState(false);

  // Live player stats synchronized from the canvas engine
  const [playerInfo, setPlayerInfo] = useState({
    level: 1,
    hp: 100,
    maxHp: 100,
    exp: 0,
    maxExp: 100,
    coins: 0,
    potions: 3,
  });

  const [gameStats, setGameStats] = useState<GameStats>({
    slimesKilled: 0,
    mushroomsKilled: 0,
    pigsKilled: 0,
    bossesKilled: 0,
    totalDamageDealt: 0,
    totalCoinsEarned: 0,
  });

  // Touch action state for mobile
  const [touchActions, setTouchActions] = useState({
    moveLeft: false,
    moveRight: false,
    jump: false,
    attack: false,
    usePotion: false,
  });

  const handleStatsUpdate = useCallback(
    (stats: {
      level: number;
      hp: number;
      maxHp: number;
      exp: number;
      maxExp: number;
      coins: number;
      potions: number;
      gameStats: GameStats;
    }) => {
      setPlayerInfo({
        level: stats.level,
        hp: stats.hp,
        maxHp: stats.maxHp,
        exp: stats.exp,
        maxExp: stats.maxExp,
        coins: stats.coins,
        potions: stats.potions,
      });
      setGameStats(stats.gameStats);
    },
    []
  );

  const handleTouchActionChange = useCallback((action: string, active: boolean) => {
    setTouchActions((prev) => ({
      ...prev,
      [action]: active,
    }));
  }, []);

  const handleSummonBoss = useCallback(() => {
    if ((window as unknown as { summonBoss?: () => void }).summonBoss) {
      (window as unknown as { summonBoss: () => void }).summonBoss();
    }
  }, []);

  return (
    <main
      id="game-root-screen"
      className="min-h-screen bg-[#111215] text-zinc-100 flex flex-col items-center justify-center p-2 sm:p-4 font-['Noto_Sans_TC'] selection:bg-amber-500 selection:text-black"
    >
      <div className="w-full max-w-[800px] flex flex-col items-center">
        {/* Top Header bar */}
        <GameHeader
          isMuted={isMuted}
          isPaused={isPaused}
          onToggleMute={() => setIsMuted((prev) => !prev)}
          onTogglePause={() => setIsPaused((prev) => !prev)}
          onSummonBoss={handleSummonBoss}
          onOpenStats={() => setIsStatsOpen(true)}
          level={playerInfo.level}
          coins={playerInfo.coins}
        />

        {/* Canvas Game Arena */}
        <GameCanvas
          isMuted={isMuted}
          isPaused={isPaused}
          onStatsUpdate={handleStatsUpdate}
          externalActions={touchActions}
        />

        {/* Mobile / Touch Action Controls */}
        <TouchControls
          onActionChange={handleTouchActionChange}
          potionCount={playerInfo.potions}
        />

        {/* Instructions & Features Panel */}
        <InstructionsPanel />
      </div>

      {/* Stats Summary Modal */}
      <StatsModal
        isOpen={isStatsOpen}
        onClose={() => setIsStatsOpen(false)}
        stats={gameStats}
        level={playerInfo.level}
        hp={playerInfo.hp}
        maxHp={playerInfo.maxHp}
        coins={playerInfo.coins}
        exp={playerInfo.exp}
        maxExp={playerInfo.maxExp}
      />
    </main>
  );
}
