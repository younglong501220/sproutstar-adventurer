import React from 'react';
import { X, Trophy, Swords, Coins, Skull } from 'lucide-react';
import { GameStats } from '../types';

interface StatsModalProps {
  isOpen: boolean;
  onClose: () => void;
  stats: GameStats;
  level: number;
  hp: number;
  maxHp: number;
  coins: number;
  exp: number;
  maxExp: number;
}

export const StatsModal: React.FC<StatsModalProps> = ({
  isOpen,
  onClose,
  stats,
  level,
  hp,
  maxHp,
  coins,
  exp,
  maxExp,
}) => {
  if (!isOpen) return null;

  return (
    <div
      id="stats-modal-backdrop"
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        id="stats-modal-card"
        className="w-full max-w-md bg-[#1e1c18] border-2 border-[#5c4033] rounded-2xl p-5 shadow-2xl text-zinc-200 animate-in fade-in zoom-in duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-zinc-700">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-400" />
            <h2 className="font-bold text-base text-amber-200">星芽冒險者 · 冒險戰報</h2>
          </div>
          <button
            id="btn-close-stats"
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Character overview cards */}
        <div className="grid grid-cols-2 gap-3 my-4">
          <div className="bg-zinc-900/80 p-3 rounded-xl border border-zinc-800">
            <div className="text-xs text-zinc-400">當前等級</div>
            <div className="text-xl font-black text-amber-300 font-mono">Lv.{level}</div>
            <div className="text-[11px] text-emerald-400 mt-0.5">
              EXP {((exp / maxExp) * 100).toFixed(1)}%
            </div>
          </div>

          <div className="bg-zinc-900/80 p-3 rounded-xl border border-zinc-800">
            <div className="text-xs text-zinc-400">當前生命</div>
            <div className="text-xl font-black text-rose-400 font-mono">
              {Math.ceil(hp)} / {maxHp}
            </div>
            <div className="text-[11px] text-zinc-400 mt-0.5">狀態：良好</div>
          </div>
        </div>

        {/* Combat Stats */}
        <div className="space-y-2.5 my-3">
          <div className="text-xs font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
            <Swords className="w-3.5 h-3.5 text-amber-400" />
            戰鬥統計
          </div>

          <div className="bg-zinc-900/60 rounded-xl p-3 border border-zinc-800/80 divide-y divide-zinc-800/60 text-xs">
            <div className="flex items-center justify-between py-1.5">
              <span className="text-zinc-400 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                擊殺苔團子
              </span>
              <span className="font-bold text-zinc-200 font-mono">{stats.slimesKilled} 隻</span>
            </div>

            <div className="flex items-center justify-between py-1.5">
              <span className="text-zinc-400 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-orange-400" />
                擊殺橡實兵
              </span>
              <span className="font-bold text-zinc-200 font-mono">{stats.mushroomsKilled} 隻</span>
            </div>

            <div className="flex items-center justify-between py-1.5">
              <span className="text-zinc-400 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-pink-400" />
                擊殺長耳跳跳兔
              </span>
              <span className="font-bold text-zinc-200 font-mono">{stats.pigsKilled} 隻</span>
            </div>

            <div className="flex items-center justify-between py-1.5">
              <span className="text-zinc-400 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-purple-400" />
                擊殺暗影巫師（遠程）
              </span>
              <span className="font-bold text-purple-300 font-mono">{stats.wraithsKilled} 隻</span>
            </div>

            <div className="flex items-center justify-between py-1.5">
              <span className="text-zinc-400 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-red-500" />
                擊殺鋼鐵巨獸（精英）
              </span>
              <span className="font-bold text-red-300 font-mono">{stats.golemsKilled} 隻</span>
            </div>

            <div className="flex items-center justify-between py-1.5">
              <span className="text-amber-300 font-medium flex items-center gap-1.5">
                <Skull className="w-3.5 h-3.5 text-amber-400" />
                擊殺苔石巨像 Boss
              </span>
              <span className="font-black text-amber-300 font-mono">{stats.bossesKilled} 次</span>
            </div>

            <div className="flex items-center justify-between py-1.5">
              <span className="text-zinc-400 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                傳奇神器狀態
              </span>
              <span className={`font-bold font-mono ${stats.hasSpecialGear ? 'text-amber-300' : 'text-zinc-500'}`}>
                {stats.hasSpecialGear ? '★ 星芽烈焰短刃 (已裝備) ★' : '未獲得 (擊敗Boss掉落)'}
              </span>
            </div>

            <div className="flex items-center justify-between py-1.5">
              <span className="text-zinc-400 flex items-center gap-1.5">
                <Coins className="w-3.5 h-3.5 text-yellow-400" />
                累計拾取星芽幣
              </span>
              <span className="font-bold text-yellow-300 font-mono">{stats.totalCoinsEarned.toLocaleString()} 星芽幣</span>
            </div>

            <div className="flex items-center justify-between py-1.5">
              <span className="text-zinc-400">總輸出傷害</span>
              <span className="font-bold text-orange-300 font-mono">{stats.totalDamageDealt.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Footer Button */}
        <button
          id="btn-confirm-stats"
          type="button"
          onClick={onClose}
          className="w-full mt-3 py-2 text-xs font-bold rounded-xl bg-amber-600 hover:bg-amber-500 text-amber-950 transition-colors shadow-md"
        >
          返回冒險戰場
        </button>
      </div>
    </div>
  );
};
