import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BoardState, CellEvaluation, GameStatus, Player } from '../types';

interface BoardProps {
  board: BoardState;
  onCellClick: (index: number) => void;
  status: GameStatus;
  turn: Player;
  isAiThinking: boolean;
  evaluations?: CellEvaluation[];
  showHeatmap: boolean;
  disabled: boolean;
}

const CELL_NAMES = [
  'Top-Left',
  'Top-Center',
  'Top-Right',
  'Middle-Left',
  'Center',
  'Middle-Right',
  'Bottom-Left',
  'Bottom-Center',
  'Bottom-Right',
];

export const Board: React.FC<BoardProps> = ({
  board,
  onCellClick,
  status,
  turn,
  isAiThinking,
  evaluations = [],
  showHeatmap,
  disabled,
}) => {
  const isWinningCell = (index: number) => {
    return status.winningLine?.combo.includes(index) ?? false;
  };

  const getEvaluationForCell = (index: number) => {
    return evaluations.find((e) => e.index === index);
  };

  return (
    <div className="relative flex flex-col items-center">
      {/* Turn & Status Indicator Banner */}
      <div className="mb-4 h-9 flex items-center justify-center">
        {status.state === 'playing' ? (
          <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-800/80 border border-slate-700/80 text-xs font-medium text-slate-200 shadow-sm">
            {isAiThinking ? (
              <>
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                <span className="text-cyan-300">AI is computing Minimax decision tree...</span>
              </>
            ) : (
              <>
                <span>Current Turn:</span>
                <span
                  className={`font-bold px-2 py-0.5 rounded text-sm ${
                    turn === 'X'
                      ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                      : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                  }`}
                >
                  Player {turn}
                </span>
              </>
            )}
          </div>
        ) : status.state === 'won' ? (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className={`flex items-center gap-2 px-5 py-1.5 rounded-full text-sm font-bold border shadow-lg ${
              status.winner === 'X'
                ? 'bg-cyan-950/80 border-cyan-500/50 text-cyan-300 shadow-cyan-500/20'
                : 'bg-rose-950/80 border-rose-500/50 text-rose-300 shadow-rose-500/20'
            }`}
          >
            <span>🎉 Player {status.winner} Wins!</span>
          </motion.div>
        ) : (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex items-center gap-2 px-5 py-1.5 rounded-full text-sm font-bold bg-amber-950/80 border border-amber-500/50 text-amber-300 shadow-lg shadow-amber-500/20"
          >
            <span>🤝 Game Ended in a Draw!</span>
          </motion.div>
        )}
      </div>

      {/* Main Grid */}
      <div className="relative p-3 bg-slate-900/90 rounded-2xl border border-slate-800 shadow-2xl shadow-cyan-950/20 max-w-md w-full aspect-square">
        <div className="grid grid-cols-3 grid-rows-3 gap-3 w-full h-full">
          {board.map((cell, index) => {
            const isWinner = isWinningCell(index);
            const evaluation = getEvaluationForCell(index);
            const isEmpty = cell === null;
            const canClick = isEmpty && !disabled && !isAiThinking && status.state === 'playing';

            return (
              <button
                key={index}
                id={`cell-${index}`}
                onClick={() => canClick && onCellClick(index)}
                disabled={!canClick}
                aria-label={`Square ${CELL_NAMES[index]}`}
                className={`relative flex flex-col items-center justify-center rounded-xl transition-all duration-200 select-none overflow-hidden ${
                  isEmpty
                    ? canClick
                      ? 'bg-slate-800/60 hover:bg-slate-700/80 hover:border-cyan-500/40 border border-slate-700/50 cursor-pointer group'
                      : 'bg-slate-800/30 border border-slate-800/80 cursor-not-allowed'
                    : isWinner
                    ? cell === 'X'
                      ? 'bg-cyan-950/90 border-2 border-cyan-400 shadow-lg shadow-cyan-500/40'
                      : 'bg-rose-950/90 border-2 border-rose-400 shadow-lg shadow-rose-500/40'
                    : 'bg-slate-800/80 border border-slate-700/60'
                }`}
              >
                {/* Cell Contents */}
                <AnimatePresence mode="wait">
                  {cell && (
                    <motion.span
                      initial={{ scale: 0, rotate: cell === 'X' ? -45 : 45 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: 'spring', stiffness: 350, damping: 25 }}
                      className={`text-4xl sm:text-5xl font-extrabold font-mono tracking-wider ${
                        cell === 'X'
                          ? 'text-cyan-400 drop-shadow-[0_0_12px_rgba(34,211,238,0.6)]'
                          : 'text-rose-400 drop-shadow-[0_0_12px_rgba(251,113,133,0.6)]'
                      } ${isWinner ? 'scale-110 animate-bounce' : ''}`}
                    >
                      {cell}
                    </motion.span>
                  )}
                </AnimatePresence>

                {/* Hover Ghost Icon for active player */}
                {isEmpty && canClick && (
                  <span
                    className={`text-3xl font-mono font-bold opacity-0 group-hover:opacity-30 transition-opacity ${
                      turn === 'X' ? 'text-cyan-400' : 'text-rose-400'
                    }`}
                  >
                    {turn}
                  </span>
                )}

                {/* Heatmap Overlay */}
                {showHeatmap && isEmpty && evaluation && status.state === 'playing' && (
                  <div
                    className={`absolute bottom-1 px-1.5 py-0.5 rounded text-[10px] font-mono font-bold transition-all ${
                      evaluation.quality === 'best'
                        ? 'bg-emerald-950/90 border border-emerald-500/50 text-emerald-300'
                        : evaluation.quality === 'worst'
                        ? 'bg-rose-950/90 border border-rose-500/50 text-rose-300'
                        : 'bg-slate-900/90 border border-slate-700 text-slate-300'
                    }`}
                  >
                    {evaluation.label}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
