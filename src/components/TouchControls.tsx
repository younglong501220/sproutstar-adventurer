import React from 'react';
import { ArrowLeft, ArrowRight, ArrowUp, Sword, Heart } from 'lucide-react';

interface TouchControlsProps {
  onActionChange: (action: string, active: boolean) => void;
  potionCount: number;
}

export const TouchControls: React.FC<TouchControlsProps> = ({
  onActionChange,
  potionCount,
}) => {
  const handleTouch = (action: string, active: boolean, e: React.TouchEvent | React.MouseEvent) => {
    e.preventDefault();
    onActionChange(action, active);
  };

  return (
    <div
      id="touch-controls"
      data-lf="controls" className="w-full max-w-[800px] mt-3 flex items-center justify-between px-2 select-none md:hidden"
    >
      {/* Directional Pad */}
      <div className="flex items-center gap-2">
        <button
          id="btn-move-left"
          type="button"
          onTouchStart={(e) => handleTouch('moveLeft', true, e)}
          onTouchEnd={(e) => handleTouch('moveLeft', false, e)}
          onMouseDown={(e) => handleTouch('moveLeft', true, e)}
          onMouseUp={(e) => handleTouch('moveLeft', false, e)}
          onMouseLeave={(e) => handleTouch('moveLeft', false, e)}
          className="w-14 h-14 rounded-2xl bg-zinc-800/90 active:bg-zinc-700 border-2 border-zinc-600 shadow-lg flex items-center justify-center text-zinc-200 active:scale-95 transition-transform"
        >
          <ArrowLeft className="w-7 h-7" />
        </button>

        <button
          id="btn-move-right"
          type="button"
          onTouchStart={(e) => handleTouch('moveRight', true, e)}
          onTouchEnd={(e) => handleTouch('moveRight', false, e)}
          onMouseDown={(e) => handleTouch('moveRight', true, e)}
          onMouseUp={(e) => handleTouch('moveRight', false, e)}
          onMouseLeave={(e) => handleTouch('moveRight', false, e)}
          className="w-14 h-14 rounded-2xl bg-zinc-800/90 active:bg-zinc-700 border-2 border-zinc-600 shadow-lg flex items-center justify-center text-zinc-200 active:scale-95 transition-transform"
        >
          <ArrowRight className="w-7 h-7" />
        </button>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-3">
        {/* Potion button */}
        <button
          id="btn-action-potion"
          type="button"
          onTouchStart={(e) => handleTouch('usePotion', true, e)}
          onTouchEnd={(e) => handleTouch('usePotion', false, e)}
          onClick={(e) => {
            if ((window as unknown as { usePotion?: () => void }).usePotion) {
              (window as unknown as { usePotion: () => void }).usePotion();
            }
          }}
          className="relative w-12 h-12 rounded-2xl bg-rose-950/80 active:bg-rose-900 border-2 border-rose-500 shadow-lg flex flex-col items-center justify-center text-rose-300 active:scale-95 transition-transform"
        >
          <Heart className="w-5 h-5 fill-rose-500" />
          <span className="text-[10px] font-bold mt-0.5 text-white">x{potionCount}</span>
        </button>

        {/* Jump button */}
        <button
          id="btn-action-jump"
          type="button"
          onTouchStart={(e) => handleTouch('jump', true, e)}
          onTouchEnd={(e) => handleTouch('jump', false, e)}
          onMouseDown={(e) => handleTouch('jump', true, e)}
          onMouseUp={(e) => handleTouch('jump', false, e)}
          onMouseLeave={(e) => handleTouch('jump', false, e)}
          className="w-14 h-14 rounded-2xl bg-sky-900/90 active:bg-sky-800 border-2 border-sky-400 shadow-lg flex flex-col items-center justify-center text-sky-200 active:scale-95 transition-transform font-bold text-xs"
        >
          <ArrowUp className="w-6 h-6" />
          <span className="text-[10px]">跳躍</span>
        </button>

        {/* Attack button */}
        <button
          id="btn-action-attack"
          type="button"
          onTouchStart={(e) => handleTouch('attack', true, e)}
          onTouchEnd={(e) => handleTouch('attack', false, e)}
          onMouseDown={(e) => handleTouch('attack', true, e)}
          onMouseUp={(e) => handleTouch('attack', false, e)}
          onMouseLeave={(e) => handleTouch('attack', false, e)}
          className="w-16 h-16 rounded-2xl bg-amber-600/90 active:bg-amber-500 border-2 border-amber-300 shadow-lg flex flex-col items-center justify-center text-amber-100 active:scale-95 transition-transform font-black"
        >
          <Sword className="w-7 h-7" />
          <span className="text-[10px] tracking-wider">攻擊</span>
        </button>
      </div>
    </div>
  );
};
