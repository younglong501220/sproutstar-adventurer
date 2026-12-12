import React from 'react';

export const InstructionsPanel: React.FC = () => {
  return (
    <div
      id="instructions-panel"
      className="w-full max-w-[800px] mt-3.5 bg-[#21201c] text-zinc-200 p-3.5 sm:p-4 rounded-xl border border-[#524438] shadow-lg text-sm"
    >
      <div className="flex items-center justify-between mb-2 pb-2 border-b border-zinc-800">
        <div className="flex items-center gap-2">
          <span className="text-amber-400 font-bold">🎮 操作控制說明</span>
          <span className="text-[11px] px-2 py-0.5 rounded bg-zinc-800 text-zinc-400">鍵盤 / 觸控皆支援</span>
        </div>
        <span className="text-xs text-amber-500/80 font-mono">SPROUTSTAR MINI</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-4 my-2 text-xs sm:text-sm">
        <div className="flex items-center gap-2">
          <span className="text-zinc-400 font-medium">移動：</span>
          <span className="px-2 py-1 bg-zinc-800 text-amber-300 rounded border-b-2 border-zinc-950 font-bold shadow-sm">←</span>
          <span className="px-2 py-1 bg-zinc-800 text-amber-300 rounded border-b-2 border-zinc-950 font-bold shadow-sm">→</span>
          <span className="text-zinc-500 text-xs">或</span>
          <span className="px-2 py-1 bg-zinc-800 text-amber-300 rounded border-b-2 border-zinc-950 font-bold shadow-sm">A</span>
          <span className="px-2 py-1 bg-zinc-800 text-amber-300 rounded border-b-2 border-zinc-950 font-bold shadow-sm">D</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-zinc-400 font-medium">跳躍：</span>
          <span className="px-2.5 py-1 bg-zinc-800 text-amber-300 rounded border-b-2 border-zinc-950 font-bold shadow-sm">Space</span>
          <span className="text-zinc-500 text-xs">或</span>
          <span className="px-2 py-1 bg-zinc-800 text-amber-300 rounded border-b-2 border-zinc-950 font-bold shadow-sm">Z</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-zinc-400 font-medium">攻擊：</span>
          <span className="px-2.5 py-1 bg-zinc-800 text-amber-300 rounded border-b-2 border-zinc-950 font-bold shadow-sm">X</span>
          <span className="text-zinc-500 text-xs">或</span>
          <span className="px-2.5 py-1 bg-zinc-800 text-amber-300 rounded border-b-2 border-zinc-950 font-bold shadow-sm">Ctrl</span>
        </div>
      </div>

      <div className="mt-2.5 pt-2.5 border-t border-zinc-800/80 space-y-1.5 text-xs text-zinc-400">
        <div>
          擊倒「<span className="text-emerald-400 font-semibold">苔團子</span>」、「<span className="text-orange-400 font-semibold">橡實兵</span>」、「<span className="text-pink-400 font-semibold">長耳跳跳兔</span>」，以及遠程「<span className="text-purple-400 font-semibold">暗影巫師</span>」（發射暗黑法球）與精英「<span className="text-red-400 font-semibold">鋼鐵巨獸</span>」（重踏地震波）獲得經驗值與星芽幣！
        </div>
        <div className="text-amber-200/90">
          👑 點擊上方「<span className="text-amber-400 font-bold">召喚 Boss</span>」迎戰「<span className="text-rose-400 font-bold">狂暴苔石巨像</span>」：擁有【狂暴衝鋒】與【泰山壓頂】絕技，半血暴走召喚【天崩流星雨】！擊敗可奪取傳奇神器「<span className="text-yellow-300 font-bold">★ 星芽烈焰短刃 ★</span>」（攻擊力大增、50% 暴擊率與烈焰刀光）！
        </div>
        <div className="flex flex-wrap items-center gap-3 text-amber-300/90 text-[11px] pt-1">
          <span>✨ 滿 100% EXP 觸發 Level Up</span>
          <span>🧪 按 Q / 1 鍵或點擊藥水恢復 50 HP</span>
          <span>🗡️ 斬擊自帶擊退硬直</span>
        </div>
      </div>
    </div>
  );
};
