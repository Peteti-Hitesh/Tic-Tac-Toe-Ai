import React from 'react';
import { GameStats } from '../types';
import { Trophy, Flame, RefreshCw } from 'lucide-react';

interface StatsBarProps {
  stats: GameStats;
  onResetStats: () => void;
}

export const StatsBar: React.FC<StatsBarProps> = ({ stats, onResetStats }) => {
  return (
    <div className="w-full max-w-md bg-slate-900/90 rounded-2xl border border-slate-800 p-4 flex flex-col gap-3 shadow-xl">
      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
        <div className="flex items-center gap-2 text-slate-200 font-semibold text-xs tracking-wide uppercase font-mono">
          <Trophy className="w-4 h-4 text-amber-400" />
          <span>Scoreboard & Statistics</span>
        </div>
        <button
          id="reset-stats-btn"
          onClick={onResetStats}
          title="Reset All Stats"
          className="p-1 rounded text-slate-500 hover:text-slate-300 hover:bg-slate-800 transition-all"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {/* X Wins */}
        <div className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-cyan-950/40 border border-cyan-800/40">
          <span className="text-[10px] font-bold uppercase text-cyan-400 tracking-wider">Player X</span>
          <span className="text-xl font-black font-mono text-cyan-300">{stats.xWins}</span>
          <span className="text-[10px] text-slate-400">Wins</span>
        </div>

        {/* Draws */}
        <div className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-slate-950/50 border border-slate-800">
          <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">Draws</span>
          <span className="text-xl font-black font-mono text-slate-300">{stats.draws}</span>
          <span className="text-[10px] text-slate-500">Ties</span>
        </div>

        {/* O Wins */}
        <div className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-rose-950/40 border border-rose-800/40">
          <span className="text-[10px] font-bold uppercase text-rose-400 tracking-wider">Player O</span>
          <span className="text-xl font-black font-mono text-rose-300">{stats.oWins}</span>
          <span className="text-[10px] text-slate-400">Wins</span>
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-slate-400 pt-1 px-1">
        <div className="flex items-center gap-1.5">
          <Flame className="w-3.5 h-3.5 text-amber-500" />
          <span>
            Streak: <strong className="text-slate-200">{stats.currentStreak}</strong> (Best:{' '}
            <strong className="text-amber-400">{stats.bestStreak}</strong>)
          </span>
        </div>
        <div>
          Total Matches: <strong className="text-slate-200">{stats.totalGames}</strong>
        </div>
      </div>
    </div>
  );
};
