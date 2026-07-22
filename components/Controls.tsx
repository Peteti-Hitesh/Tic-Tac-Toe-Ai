import React from 'react';
import { RotateCcw, Undo2, Zap, User, Bot, Sparkles, SlidersHorizontal } from 'lucide-react';
import { Difficulty, GameMode, StarterChoice } from '../types';

interface ControlsProps {
  mode: GameMode;
  onSelectMode: (mode: GameMode) => void;
  difficulty: Difficulty;
  onSelectDifficulty: (difficulty: Difficulty) => void;
  starter: StarterChoice;
  onSelectStarter: (starter: StarterChoice) => void;
  onResetGame: () => void;
  onUndoMove: () => void;
  canUndo: boolean;
  isAiPlaying: boolean;
}

export const Controls: React.FC<ControlsProps> = ({
  mode,
  onSelectMode,
  difficulty,
  onSelectDifficulty,
  starter,
  onSelectStarter,
  onResetGame,
  onUndoMove,
  canUndo,
  isAiPlaying,
}) => {
  return (
    <div className="w-full max-w-md bg-slate-900/90 rounded-2xl border border-slate-800 p-4 sm:p-5 flex flex-col gap-4 shadow-xl">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
        <div className="flex items-center gap-2 text-slate-200 font-semibold text-sm">
          <SlidersHorizontal className="w-4 h-4 text-cyan-400" />
          <span>Match Configuration</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            id="undo-move-btn"
            onClick={onUndoMove}
            disabled={!canUndo || isAiPlaying}
            title="Undo Last Move"
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
              canUndo && !isAiPlaying
                ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                : 'bg-slate-900 text-slate-600 border border-slate-800 cursor-not-allowed'
            }`}
          >
            <Undo2 className="w-3.5 h-3.5" />
            <span>Undo</span>
          </button>

          <button
            id="reset-game-btn"
            onClick={onResetGame}
            title="Start New Game"
            className="flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white shadow-md shadow-cyan-600/20 transition-all"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>New Game</span>
          </button>
        </div>
      </div>

      {/* Game Mode Selector */}
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-medium text-slate-400">Game Mode</label>
        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-950/80 border border-slate-800/80">
          <button
            id="mode-human-vs-ai"
            onClick={() => onSelectMode('human-vs-ai')}
            className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-medium transition-all ${
              mode === 'human-vs-ai'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <User className="w-3.5 h-3.5 text-cyan-400" />
            <span>vs AI</span>
          </button>

          <button
            id="mode-human-vs-human"
            onClick={() => onSelectMode('human-vs-human')}
            className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-medium transition-all ${
              mode === 'human-vs-human'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <User className="w-3.5 h-3.5 text-rose-400" />
            <span>Pass & Play</span>
          </button>

          <button
            id="mode-ai-vs-ai"
            onClick={() => onSelectMode('ai-vs-ai')}
            className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-medium transition-all ${
              mode === 'ai-vs-ai'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Bot className="w-3.5 h-3.5 text-indigo-400" />
            <span>AI vs AI</span>
          </button>
        </div>
      </div>

      {/* Difficulty Setting (Visible if AI is in the game) */}
      {mode !== 'human-vs-human' && (
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-slate-400">AI Difficulty</label>
            <span className="text-[10px] text-cyan-400 font-mono">
              {difficulty === 'unbeatable' ? 'Minimax (Optimal)' : difficulty === 'medium' ? 'Mixed (75%)' : 'Casual (35%)'}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-950/80 border border-slate-800/80">
            <button
              id="diff-unbeatable"
              onClick={() => onSelectDifficulty('unbeatable')}
              className={`flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg text-xs font-medium transition-all ${
                difficulty === 'unbeatable'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <Zap className="w-3 h-3 text-emerald-400" />
              <span>Unbeatable</span>
            </button>

            <button
              id="diff-medium"
              onClick={() => onSelectDifficulty('medium')}
              className={`flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg text-xs font-medium transition-all ${
                difficulty === 'medium'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <span>Medium</span>
            </button>

            <button
              id="diff-easy"
              onClick={() => onSelectDifficulty('easy')}
              className={`flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg text-xs font-medium transition-all ${
                difficulty === 'easy'
                  ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <span>Easy</span>
            </button>
          </div>
        </div>
      )}

      {/* Starter Choice */}
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-medium text-slate-400">First Player</label>
        <div className="grid grid-cols-4 gap-1.5 p-1 rounded-xl bg-slate-950/80 border border-slate-800/80">
          <button
            id="starter-X"
            onClick={() => onSelectStarter('X')}
            className={`py-1.5 rounded-lg text-xs font-medium transition-all ${
              starter === 'X'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            Player X
          </button>
          <button
            id="starter-O"
            onClick={() => onSelectStarter('O')}
            className={`py-1.5 rounded-lg text-xs font-medium transition-all ${
              starter === 'O'
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            Player O
          </button>
          <button
            id="starter-alternate"
            onClick={() => onSelectStarter('alternate')}
            className={`py-1.5 rounded-lg text-xs font-medium transition-all ${
              starter === 'alternate'
                ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            Alternate
          </button>
          <button
            id="starter-random"
            onClick={() => onSelectStarter('random')}
            className={`py-1.5 rounded-lg text-xs font-medium transition-all ${
              starter === 'random'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Sparkles className="w-3 h-3 inline mr-0.5" />
            Random
          </button>
        </div>
      </div>
    </div>
  );
};
