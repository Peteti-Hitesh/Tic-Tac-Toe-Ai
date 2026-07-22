import React from 'react';
import { MoveRecord } from '../types';
import { History, Clock, Brain } from 'lucide-react';

interface MoveHistoryProps {
  moves: MoveRecord[];
  onJumpToMove?: (step: number) => void;
  currentStep: number;
}

const CELL_COORDS = [
  'Top Left (0,0)',
  'Top Center (0,1)',
  'Top Right (0,2)',
  'Middle Left (1,0)',
  'Center (1,1)',
  'Middle Right (1,2)',
  'Bottom Left (2,0)',
  'Bottom Center (2,1)',
  'Bottom Right (2,2)',
];

export const MoveHistory: React.FC<MoveHistoryProps> = ({ moves, onJumpToMove, currentStep }) => {
  if (moves.length === 0) {
    return (
      <div className="w-full max-w-md bg-slate-900/90 rounded-2xl border border-slate-800 p-4 text-center text-xs text-slate-500">
        No moves played yet. Click any cell to begin!
      </div>
    );
  }

  return (
    <div className="w-full max-w-md bg-slate-900/90 rounded-2xl border border-slate-800 p-4 flex flex-col gap-3 shadow-xl">
      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
        <div className="flex items-center gap-2 text-slate-200 font-semibold text-xs tracking-wide uppercase font-mono">
          <History className="w-4 h-4 text-cyan-400" />
          <span>Move Timeline & Analytics</span>
        </div>
        <span className="text-[10px] text-slate-400 font-mono">{moves.length} Steps</span>
      </div>

      <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1 custom-scrollbar">
        {moves.map((move) => {
          const isSelected = move.step === currentStep;

          return (
            <div
              key={move.step}
              onClick={() => onJumpToMove && onJumpToMove(move.step)}
              className={`flex items-center justify-between p-2 rounded-xl text-xs transition-all ${
                isSelected
                  ? 'bg-slate-800 border border-cyan-500/40 shadow-sm'
                  : 'bg-slate-950/50 border border-slate-800/80 hover:bg-slate-800/40'
              } ${onJumpToMove ? 'cursor-pointer' : ''}`}
            >
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-slate-500 font-bold w-4 text-right">#{move.step}</span>
                <span
                  className={`font-mono font-black px-1.5 py-0.5 rounded ${
                    move.player === 'X' ? 'bg-cyan-950 text-cyan-400' : 'bg-rose-950 text-rose-400'
                  }`}
                >
                  {move.player}
                </span>
                <span className="text-slate-300 font-medium">{CELL_COORDS[move.index]}</span>
              </div>

              <div className="flex items-center gap-3 text-[10px] text-slate-400 font-mono">
                {move.nodesEvaluated !== undefined && (
                  <span className="flex items-center gap-1 text-indigo-300" title="Minimax Nodes Evaluated">
                    <Brain className="w-3 h-3 text-indigo-400" />
                    {move.nodesEvaluated} nodes
                  </span>
                )}
                {move.timeMs !== undefined && (
                  <span className="flex items-center gap-1 text-slate-400" title="Computation Time">
                    <Clock className="w-3 h-3 text-slate-500" />
                    {move.timeMs}ms
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
