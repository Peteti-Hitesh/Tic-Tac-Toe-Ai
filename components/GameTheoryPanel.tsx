import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Brain, GitBranch, ShieldCheck, Zap, Layers, BarChart2 } from 'lucide-react';
import { BoardState, CellEvaluation, MinimaxResult, Player } from '../types';

interface GameTheoryPanelProps {
  isOpen: boolean;
  onClose: () => void;
  minimaxResult: MinimaxResult | null;
  board: BoardState;
  aiPlayer: Player;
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

export const GameTheoryPanel: React.FC<GameTheoryPanelProps> = ({
  isOpen,
  onClose,
  minimaxResult,
  board,
  aiPlayer,
}) => {
  if (!isOpen) return null;

  const totalPossibleStatesWithoutPruning = 362880; // 9! total positions in full raw game tree
  const nodesEvaluated = minimaxResult?.nodesEvaluated || 0;
  const savingsPct =
    nodesEvaluated > 0
      ? Math.max(0, Math.round(((totalPossibleStatesWithoutPruning - nodesEvaluated) / totalPossibleStatesWithoutPruning) * 100))
      : 99;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 sm:p-5 border-b border-slate-800 bg-slate-950/60">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400">
                <Brain className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <span>Game Theory & Minimax Engine</span>
                </h2>
                <p className="text-xs text-slate-400">
                  Zero-Sum Game Analysis & Alpha-Beta Pruning Tree
                </p>
              </div>
            </div>
            <button
              id="close-game-theory-panel"
              onClick={onClose}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="p-4 sm:p-6 overflow-y-auto space-y-6 custom-scrollbar text-slate-300 text-xs leading-relaxed">
            {/* Key Performance Metrics */}
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col gap-1">
                <div className="flex items-center gap-1.5 text-slate-400 font-mono text-[10px] uppercase">
                  <GitBranch className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Nodes Evaluated</span>
                </div>
                <span className="text-lg font-bold font-mono text-cyan-300">
                  {nodesEvaluated.toLocaleString()}
                </span>
                <span className="text-[10px] text-slate-500">Tree search space</span>
              </div>

              <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col gap-1">
                <div className="flex items-center gap-1.5 text-slate-400 font-mono text-[10px] uppercase">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Pruning Savings</span>
                </div>
                <span className="text-lg font-bold font-mono text-emerald-300">
                  ~{savingsPct}%
                </span>
                <span className="text-[10px] text-slate-500">Subtree pruning</span>
              </div>

              <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col gap-1">
                <div className="flex items-center gap-1.5 text-slate-400 font-mono text-[10px] uppercase">
                  <Zap className="w-3.5 h-3.5 text-amber-400" />
                  <span>Solve Speed</span>
                </div>
                <span className="text-lg font-bold font-mono text-amber-300">
                  {minimaxResult?.timeMs ?? 0} ms
                </span>
                <span className="text-[10px] text-slate-500">Compute duration</span>
              </div>
            </div>

            {/* Candidate Move Evaluation Branches */}
            {minimaxResult && minimaxResult.evaluations.length > 0 && (
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center gap-2 text-slate-200 font-semibold">
                  <BarChart2 className="w-4 h-4 text-indigo-400" />
                  <span>Current Position Move Evaluations (AI Player: {aiPlayer})</span>
                </div>

                <div className="space-y-2">
                  {minimaxResult.evaluations.map((item) => (
                    <div
                      key={item.index}
                      className={`p-3 rounded-xl border flex items-center justify-between ${
                        item.index === minimaxResult.bestMove
                          ? 'bg-indigo-950/40 border-indigo-500/50 text-indigo-200 shadow-md shadow-indigo-950/30'
                          : 'bg-slate-950/60 border-slate-800 text-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`w-6 h-6 rounded-lg font-mono font-bold flex items-center justify-center text-xs ${
                            item.index === minimaxResult.bestMove
                              ? 'bg-indigo-500 text-white'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {item.index}
                        </span>
                        <div>
                          <div className="font-semibold text-xs text-white">
                            {CELL_COORDS[item.index]}
                            {item.index === minimaxResult.bestMove && (
                              <span className="ml-2 text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 uppercase tracking-wider font-mono font-bold">
                                Optimal Pick
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-slate-400 font-mono">
                            Score Outcome: {item.label}
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        <span
                          className={`px-2 py-1 rounded text-xs font-mono font-bold ${
                            item.score > 0
                              ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                              : item.score < 0
                              ? 'bg-rose-950 text-rose-400 border border-rose-800'
                              : 'bg-slate-800 text-slate-300 border border-slate-700'
                          }`}
                        >
                          Score: {item.score}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Zero-Sum Game Theory Principles */}
            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 flex flex-col gap-2">
              <div className="flex items-center gap-2 text-cyan-400 font-semibold">
                <Layers className="w-4 h-4" />
                <span>How Minimax Guarantees Unbeaten Play</span>
              </div>
              <ul className="list-disc list-inside space-y-1.5 text-slate-400 text-xs pl-1">
                <li>
                  <strong className="text-slate-200">Zero-Sum Principle:</strong> One player's gain is strictly equal to the opponent's loss.
                </li>
                <li>
                  <strong className="text-slate-200">Maximizer vs Minimizer:</strong> The AI (Maximizer) assumes the human player (Minimizer) will always pick the best possible counter-move.
                </li>
                <li>
                  <strong className="text-slate-200">Alpha-Beta Pruning:</strong> Maintains alpha and beta bounds to discard subtrees that are strictly inferior to already explored paths, speeding up computation without sacrificing accuracy.
                </li>
                <li>
                  <strong className="text-slate-200">Depth Preference:</strong> Evaluates terminal wins at shallow depths higher (+10 minus depth) so the AI wins in as few moves as possible.
                </li>
              </ul>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
