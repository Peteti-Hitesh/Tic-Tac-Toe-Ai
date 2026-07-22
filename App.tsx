import { useState, useEffect, useCallback, useRef } from 'react';
import confetti from 'canvas-confetti';
import { Navbar } from './components/Navbar';
import { Board } from './components/Board';
import { Controls } from './components/Controls';
import { StatsBar } from './components/StatsBar';
import { MoveHistory } from './components/MoveHistory';
import { GameTheoryPanel } from './components/GameTheoryPanel';
import {
  BoardState,
  Difficulty,
  GameMode,
  GameStats,
  GameStatus,
  MinimaxResult,
  MoveRecord,
  Player,
  StarterChoice,
} from './types';
import { checkGameStatus, computeMinimax, getAIMove } from './utils/minimax';
import { sound } from './utils/audio';

const STATS_STORAGE_KEY = 'tictactoe_ai_stats_v1';

export default function App() {
  // Game Setup & Options State
  const [gameMode, setGameMode] = useState<GameMode>('human-vs-ai');
  const [difficulty, setDifficulty] = useState<Difficulty>('unbeatable');
  const [starter, setStarter] = useState<StarterChoice>('X');
  const [humanPlayer] = useState<Player>('X');
  const [aiPlayer, setAiPlayer] = useState<Player>('O');

  // Match State
  const [board, setBoard] = useState<BoardState>(Array(9).fill(null));
  const [turn, setTurn] = useState<Player>('X');
  const [status, setStatus] = useState<GameStatus>({ state: 'playing', winner: null, winningLine: null });
  const [moveHistory, setMoveHistory] = useState<MoveRecord[]>([]);
  const [isAiThinking, setIsAiThinking] = useState<boolean>(false);
  const [minimaxResult, setMinimaxResult] = useState<MinimaxResult | null>(null);

  // UI State
  const [showHeatmap, setShowHeatmap] = useState<boolean>(false);
  const [showGameTheoryModal, setShowGameTheoryModal] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // Scoreboard / Stats State
  const [stats, setStats] = useState<GameStats>(() => {
    try {
      const saved = localStorage.getItem(STATS_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // Fallback
    }
    return {
      xWins: 0,
      oWins: 0,
      draws: 0,
      currentStreak: 0,
      bestStreak: 0,
      totalGames: 0,
    };
  });

  const lastStarterRef = useRef<Player>('X');

  // Save Stats
  useEffect(() => {
    try {
      localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(stats));
    } catch {
      // Ignore
    }
  }, [stats]);

  // Sync sound manager
  useEffect(() => {
    sound.enabled = soundEnabled;
  }, [soundEnabled]);

  // Update Minimax evaluations whenever board or turn changes
  useEffect(() => {
    if (status.state === 'playing') {
      const activeAi = gameMode === 'human-vs-ai' ? aiPlayer : turn;
      const res = computeMinimax(board, activeAi, true);
      setMinimaxResult(res);
    }
  }, [board, status.state, turn, gameMode, aiPlayer]);

  // Initialize/Reset Game
  const startNewGame = useCallback(() => {
    sound.playReset();

    let firstPlayer: Player = 'X';
    if (starter === 'X') firstPlayer = 'X';
    else if (starter === 'O') firstPlayer = 'O';
    else if (starter === 'random') firstPlayer = Math.random() < 0.5 ? 'X' : 'O';
    else if (starter === 'alternate') {
      firstPlayer = lastStarterRef.current === 'X' ? 'O' : 'X';
    }

    lastStarterRef.current = firstPlayer;

    const newAiPlayer: Player = humanPlayer === 'X' ? 'O' : 'X';
    setAiPlayer(newAiPlayer);

    const emptyBoard = Array(9).fill(null);
    setBoard(emptyBoard);
    setTurn(firstPlayer);
    setStatus({ state: 'playing', winner: null, winningLine: null });
    setMoveHistory([]);
    setIsAiThinking(false);
  }, [starter, humanPlayer]);

  // Handle Game Victory or Draw outcomes
  const handleGameOver = useCallback((finalStatus: GameStatus) => {
    if (finalStatus.state === 'won') {
      sound.playWin();
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
      });

      setStats((prev) => {
        const isXWin = finalStatus.winner === 'X';
        const isOWin = finalStatus.winner === 'O';
        const newXWins = isXWin ? prev.xWins + 1 : prev.xWins;
        const newOWins = isOWin ? prev.oWins + 1 : prev.oWins;

        // Human win vs AI increases streak
        const humanWon = (finalStatus.winner === humanPlayer && gameMode === 'human-vs-ai') || gameMode !== 'human-vs-ai';
        const newStreak = humanWon ? prev.currentStreak + 1 : 0;
        const newBest = Math.max(prev.bestStreak, newStreak);

        return {
          ...prev,
          xWins: newXWins,
          oWins: newOWins,
          currentStreak: newStreak,
          bestStreak: newBest,
          totalGames: prev.totalGames + 1,
        };
      });
    } else if (finalStatus.state === 'draw') {
      sound.playDraw();
      setStats((prev) => ({
        ...prev,
        draws: prev.draws + 1,
        totalGames: prev.totalGames + 1,
      }));
    }
  }, [gameMode, humanPlayer]);

  // Execute a move on cell index
  const makeMove = useCallback(
    (index: number, activePlayer: Player) => {
      if (board[index] !== null || status.state !== 'playing') return;

      const newBoard = [...board];
      newBoard[index] = activePlayer;
      setBoard(newBoard);

      sound.playMove(activePlayer);

      const nextTurn: Player = activePlayer === 'X' ? 'O' : 'X';

      const evalRes = computeMinimax(board, activePlayer, true);
      const newMoveRecord: MoveRecord = {
        step: moveHistory.length + 1,
        player: activePlayer,
        index,
        boardAfter: newBoard,
        score: evalRes.score,
        nodesEvaluated: evalRes.nodesEvaluated,
        timeMs: evalRes.timeMs,
      };

      setMoveHistory((prev) => [...prev, newMoveRecord]);

      const gameRes = checkGameStatus(newBoard);
      setStatus(gameRes);

      if (gameRes.state !== 'playing') {
        handleGameOver(gameRes);
      } else {
        setTurn(nextTurn);
      }
    },
    [board, status.state, moveHistory.length, handleGameOver]
  );

  // AI turn automation trigger
  useEffect(() => {
    if (status.state !== 'playing') return;

    const isAiTurn =
      (gameMode === 'human-vs-ai' && turn === aiPlayer) || gameMode === 'ai-vs-ai';

    if (isAiTurn) {
      setIsAiThinking(true);
      const timer = setTimeout(() => {
        const aiResult = getAIMove(board, turn, difficulty);
        if (aiResult.bestMove !== -1) {
          makeMove(aiResult.bestMove, turn);
        }
        setIsAiThinking(false);
      }, gameMode === 'ai-vs-ai' ? 450 : 350);

      return () => clearTimeout(timer);
    }
  }, [turn, status.state, gameMode, aiPlayer, difficulty, board, makeMove]);

  // Undo last move (undos 2 moves in vs-AI mode so human keeps turn)
  const handleUndoMove = () => {
    if (moveHistory.length === 0 || isAiThinking) return;

    sound.playReset();

    let stepsToUndo = 1;
    if (gameMode === 'human-vs-ai' && moveHistory.length >= 2) {
      stepsToUndo = 2;
    }

    const remainingHistory = moveHistory.slice(0, moveHistory.length - stepsToUndo);
    setMoveHistory(remainingHistory);

    if (remainingHistory.length === 0) {
      setBoard(Array(9).fill(null));
      setTurn(starter === 'O' ? 'O' : 'X');
    } else {
      const lastState = remainingHistory[remainingHistory.length - 1];
      setBoard(lastState.boardAfter);
      setTurn(lastState.player === 'X' ? 'O' : 'X');
    }

    setStatus({ state: 'playing', winner: null, winningLine: null });
  };

  const handleResetStats = () => {
    const emptyStats: GameStats = {
      xWins: 0,
      oWins: 0,
      draws: 0,
      currentStreak: 0,
      bestStreak: 0,
      totalGames: 0,
    };
    setStats(emptyStats);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-slate-950">
      {/* Top Bar */}
      <Navbar
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
        showHeatmap={showHeatmap}
        onToggleHeatmap={() => setShowHeatmap((prev) => !prev)}
        onOpenGameTheory={() => setShowGameTheoryModal(true)}
        streak={stats.currentStreak}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6 sm:py-10 flex flex-col lg:flex-row items-center lg:items-start justify-center gap-6 lg:gap-10">
        {/* Left Column: Board */}
        <div className="flex flex-col items-center justify-center w-full max-w-md">
          <Board
            board={board}
            onCellClick={(index) => makeMove(index, turn)}
            status={status}
            turn={turn}
            isAiThinking={isAiThinking}
            evaluations={minimaxResult?.evaluations}
            showHeatmap={showHeatmap}
            disabled={status.state !== 'playing' || isAiThinking}
          />
        </div>

        {/* Right Column: Configuration, Scoreboard & History */}
        <div className="flex flex-col items-center w-full max-w-md gap-5">
          <Controls
            mode={gameMode}
            onSelectMode={(m) => {
              setGameMode(m);
              startNewGame();
            }}
            difficulty={difficulty}
            onSelectDifficulty={setDifficulty}
            starter={starter}
            onSelectStarter={(s) => {
              setStarter(s);
              startNewGame();
            }}
            onResetGame={startNewGame}
            onUndoMove={handleUndoMove}
            canUndo={moveHistory.length > 0}
            isAiPlaying={isAiThinking}
          />

          <StatsBar stats={stats} onResetStats={handleResetStats} />

          <MoveHistory moves={moveHistory} currentStep={moveHistory.length} />
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-slate-900 bg-slate-950 py-4 text-center text-xs text-slate-500">
        <p>Built with React, Tailwind CSS, Motion & Minimax Game Theory Engine.</p>
      </footer>

      {/* Game Theory Modal */}
      <GameTheoryPanel
        isOpen={showGameTheoryModal}
        onClose={() => setShowGameTheoryModal(false)}
        minimaxResult={minimaxResult}
        board={board}
        aiPlayer={aiPlayer}
      />
    </div>
  );
}
