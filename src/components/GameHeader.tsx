import React from 'react';
import { Volume2, VolumeX, Pause, Play, Sparkles, BarChart2 } from 'lucide-react';
import { GameStats } from '../types';

interface GameHeaderProps {
  isMuted: boolean;
  isPaused: boolean;
  onToggleMute: () => void;
  onTogglePause: () => void;
  onSummonBoss: () => void;
  onOpenStats: () => void;
  level: number;
  mesos: number;
}

export const GameHeader: React.FC<GameHeaderProps> = ({
  isMuted,
  isPaused,
  onToggleMute,
  onTogglePause,
  onSummonBoss,
  onOpenStats,
  level,
  mesos,
}) => {
  return (
    <header
      id="game-header"
      className="w-full max-w-[800px] mb-3 flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 bg-[#1e1c18]/90 border-2 border-[#5c4033] rounded-xl shadow-md backdrop-blur-sm"
    >
      {/* Map location & badge */}
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500 to-red-600 flex items-center justify-center shadow-inner border border-amber-300/40 text-sm">
          🍁
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-bold text-amber-200 tracking-wide text-sm sm:text-base drop-shadow-sm font-['Noto_Sans_TC']">
              弓箭手村郊外 · 綠水靈之森
            </h1>
            <span className="text-[11px] px-1.5 py-0.5 rounded bg-amber-950/80 text-amber-300 border border-amber-600/40 font-mono font-bold">
              Ch.1
            </span>
          </div>
          <p className="text-[11px] text-zinc-400 font-sans">
            楓葉冒險者 Mini · 經典橫向卷軸動作
          </p>
        </div>
      </div>

      {/* Quick Action Buttons */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        {/* Summon Boss */}
        <button
          id="btn-summon-boss"
          type="button"
          onClick={onSummonBoss}
          title="召喚綠水靈王 Boss"
          className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold rounded-lg bg-gradient-to-r from-emerald-700 to-emerald-900 hover:from-emerald-600 hover:to-emerald-800 text-emerald-100 border border-emerald-400/50 shadow-sm active:scale-95 transition-all"
        >
          <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
          <span className="hidden sm:inline">召喚 Boss</span>
        </button>

        {/* Stats view */}
        <button
          id="btn-open-stats"
          type="button"
          onClick={onOpenStats}
          title="冒險戰報"
          className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-zinc-600 shadow-sm active:scale-95 transition-all"
        >
          <BarChart2 className="w-3.5 h-3.5 text-amber-400" />
          <span className="hidden sm:inline">戰報</span>
        </button>

        {/* Audio Mute toggle */}
        <button
          id="btn-toggle-audio"
          type="button"
          onClick={onToggleMute}
          title={isMuted ? '開啟音效' : '靜音'}
          className={`p-1.5 rounded-lg border shadow-sm transition-all active:scale-95 ${
            isMuted
              ? 'bg-red-950/60 text-red-300 border-red-700'
              : 'bg-zinc-800 text-amber-300 border-zinc-600 hover:bg-zinc-700'
          }`}
        >
          {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>

        {/* Pause toggle */}
        <button
          id="btn-toggle-pause"
          type="button"
          onClick={onTogglePause}
          title={isPaused ? '繼續遊戲' : '暫停遊戲'}
          className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-600 shadow-sm transition-all active:scale-95"
        >
          {isPaused ? <Play className="w-4 h-4 text-emerald-400" /> : <Pause className="w-4 h-4" />}
        </button>
      </div>
    </header>
  );
};
