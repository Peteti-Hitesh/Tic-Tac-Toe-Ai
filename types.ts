export type Player = 'X' | 'O';
export type Cell = Player | null;
export type BoardState = Cell[];

export type GameMode = 'human-vs-ai' | 'human-vs-human' | 'ai-vs-ai';
export type Difficulty = 'unbeatable' | 'medium' | 'easy';
export type StarterChoice = 'X' | 'O' | 'random' | 'alternate';

export interface WinningLine {
  combo: number[];
  direction: 'horizontal' | 'vertical' | 'diagonal-main' | 'diagonal-sub';
}

export interface GameStatus {
  state: 'playing' | 'won' | 'draw';
  winner: Player | null;
  winningLine: WinningLine | null;
}

export interface MoveRecord {
  step: number;
  player: Player;
  index: number;
  boardAfter: BoardState;
  score?: number;
  nodesEvaluated?: number;
  timeMs?: number;
}

export interface CellEvaluation {
  index: number;
  score: number;
  label: string; // e.g., 'Win (+10)', 'Draw (0)', 'Loss (-10)'
  quality: 'best' | 'neutral' | 'worst';
}

export interface DecisionTreeBranch {
  moveIndex: number;
  score: number;
  depth: number;
  subBranches?: DecisionTreeBranch[];
}

export interface MinimaxResult {
  bestMove: number;
  score: number;
  nodesEvaluated: number;
  timeMs: number;
  evaluations: CellEvaluation[];
  branches: DecisionTreeBranch[];
}

export interface GameStats {
  xWins: number;
  oWins: number;
  draws: number;
  currentStreak: number;
  bestStreak: number;
  totalGames: number;
}
