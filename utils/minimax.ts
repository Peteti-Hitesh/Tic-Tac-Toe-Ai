import { BoardState, CellEvaluation, DecisionTreeBranch, GameStatus, MinimaxResult, Player, WinningLine } from '../types';

export const WINNING_COMBINATIONS: { combo: number[]; direction: WinningLine['direction'] }[] = [
  // Rows
  { combo: [0, 1, 2], direction: 'horizontal' },
  { combo: [3, 4, 5], direction: 'horizontal' },
  { combo: [6, 7, 8], direction: 'horizontal' },
  // Columns
  { combo: [0, 3, 6], direction: 'vertical' },
  { combo: [1, 4, 7], direction: 'vertical' },
  { combo: [2, 5, 8], direction: 'vertical' },
  // Diagonals
  { combo: [0, 4, 8], direction: 'diagonal-main' },
  { combo: [2, 4, 6], direction: 'diagonal-sub' },
];

/**
 * Checks if there's a winner or draw on the board.
 */
export function checkGameStatus(board: BoardState): GameStatus {
  for (const item of WINNING_COMBINATIONS) {
    const [a, b, c] = item.combo;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return {
        state: 'won',
        winner: board[a],
        winningLine: {
          combo: item.combo,
          direction: item.direction,
        },
      };
    }
  }

  const isFull = board.every((cell) => cell !== null);
  if (isFull) {
    return {
      state: 'draw',
      winner: null,
      winningLine: null,
    };
  }

  return {
    state: 'playing',
    winner: null,
    winningLine: null,
  };
}

/**
 * Returns list of empty cell indices.
 */
export function getAvailableMoves(board: BoardState): number[] {
  const moves: number[] = [];
  for (let i = 0; i < board.length; i++) {
    if (board[i] === null) {
      moves.push(i);
    }
  }
  return moves;
}

interface MinimaxOptions {
  board: BoardState;
  aiPlayer: Player;
  useAlphaBeta?: boolean;
}

/**
 * Core Minimax algorithm with optional Alpha-Beta Pruning.
 */
export function computeMinimax(
  board: BoardState,
  aiPlayer: Player,
  useAlphaBeta: boolean = true
): MinimaxResult {
  const startTime = performance.now();
  const humanPlayer: Player = aiPlayer === 'X' ? 'O' : 'X';
  let nodeCount = 0;

  const available = getAvailableMoves(board);
  if (available.length === 0) {
    return {
      bestMove: -1,
      score: 0,
      nodesEvaluated: 0,
      timeMs: 0,
      evaluations: [],
      branches: [],
    };
  }

  const evaluations: CellEvaluation[] = [];
  const branches: DecisionTreeBranch[] = [];

  let bestScore = -Infinity;
  let bestMove = available[0];

  let alpha = -Infinity;
  let beta = Infinity;

  // We loop over all available moves from current position
  for (const move of available) {
    const nextBoard = [...board];
    nextBoard[move] = aiPlayer;

    const moveScore = minimax(
      nextBoard,
      0,
      false, // Next turn is human (minimizer)
      aiPlayer,
      humanPlayer,
      alpha,
      beta,
      useAlphaBeta
    );

    let quality: CellEvaluation['quality'] = 'neutral';
    let label = 'Draw (0)';

    if (moveScore > 0) {
      label = `Win (+${moveScore})`;
      quality = 'best';
    } else if (moveScore < 0) {
      label = `Loss (${moveScore})`;
      quality = 'worst';
    } else {
      label = 'Draw (0)';
      quality = 'neutral';
    }

    evaluations.push({
      index: move,
      score: moveScore,
      label,
      quality,
    });

    branches.push({
      moveIndex: move,
      score: moveScore,
      depth: 1,
    });

    if (moveScore > bestScore) {
      bestScore = moveScore;
      bestMove = move;
    }

    if (useAlphaBeta) {
      alpha = Math.max(alpha, bestScore);
    }
  }

  // Update evaluation quality relative to bestScore
  const maxScoreInEval = Math.max(...evaluations.map((e) => e.score));
  evaluations.forEach((e) => {
    if (e.score === maxScoreInEval) {
      e.quality = 'best';
    } else if (e.score < maxScoreInEval - 2) {
      e.quality = 'worst';
    } else {
      e.quality = 'neutral';
    }
  });

  const endTime = performance.now();

  return {
    bestMove,
    score: bestScore,
    nodesEvaluated: Math.max(1, nodeCount),
    timeMs: Math.round((endTime - startTime) * 100) / 100,
    evaluations,
    branches: branches.sort((a, b) => b.score - a.score),
  };

  function minimax(
    currentBoard: BoardState,
    depth: number,
    isMaximizing: boolean,
    ai: Player,
    human: Player,
    a: number,
    b: number,
    alphaBeta: boolean
  ): number {
    nodeCount++;

    const status = checkGameStatus(currentBoard);
    if (status.state === 'won') {
      if (status.winner === ai) {
        return 10 - depth; // Prefer faster wins
      } else {
        return depth - 10; // Prefer slower losses
      }
    }
    if (status.state === 'draw') {
      return 0;
    }

    const moves = getAvailableMoves(currentBoard);

    if (isMaximizing) {
      let maxEval = -Infinity;
      for (const move of moves) {
        currentBoard[move] = ai;
        const evaluation = minimax(currentBoard, depth + 1, false, ai, human, a, b, alphaBeta);
        currentBoard[move] = null;
        maxEval = Math.max(maxEval, evaluation);
        if (alphaBeta) {
          a = Math.max(a, evaluation);
          if (b <= a) break; // Beta cut-off
        }
      }
      return maxEval;
    } else {
      let minEval = Infinity;
      for (const move of moves) {
        currentBoard[move] = human;
        const evaluation = minimax(currentBoard, depth + 1, true, ai, human, a, b, alphaBeta);
        currentBoard[move] = null;
        minEval = Math.min(minEval, evaluation);
        if (alphaBeta) {
          b = Math.min(b, evaluation);
          if (b <= a) break; // Alpha cut-off
        }
      }
      return minEval;
    }
  }
}

/**
 * Gets move based on difficulty setting.
 */
export function getAIMove(
  board: BoardState,
  aiPlayer: Player,
  difficulty: 'unbeatable' | 'medium' | 'easy'
): MinimaxResult {
  const result = computeMinimax(board, aiPlayer, true);
  const available = getAvailableMoves(board);

  if (available.length === 0) return result;

  if (difficulty === 'unbeatable') {
    return result;
  }

  if (difficulty === 'medium') {
    // 75% optimal move, 25% random or sub-optimal move
    const rand = Math.random();
    if (rand < 0.75) {
      return result;
    } else {
      const bestScore = result.score;
      // Pick another move if available, or random
      const otherMoves = result.evaluations.filter((e) => e.index !== result.bestMove);
      if (otherMoves.length > 0) {
        const picked = otherMoves[Math.floor(Math.random() * otherMoves.length)];
        return {
          ...result,
          bestMove: picked.index,
          score: picked.score,
        };
      }
      return result;
    }
  }

  // Easy mode: 35% best move, 65% random move
  const rand = Math.random();
  if (rand < 0.35) {
    return result;
  } else {
    const randomIndex = available[Math.floor(Math.random() * available.length)];
    const matchingEval = result.evaluations.find((e) => e.index === randomIndex);
    return {
      ...result,
      bestMove: randomIndex,
      score: matchingEval ? matchingEval.score : 0,
    };
  }
}
