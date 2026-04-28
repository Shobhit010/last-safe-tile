export enum GameStatus {
  IDLE = 'IDLE',
  PLAYING = 'PLAYING',
  GAMEOVER = 'GAMEOVER',
}

export interface GameState {
  score: number;
  highScore: number;
  status: GameStatus;
  gridSize: number;
  safeTileIndex: number;
  timeRemaining: number;
  streak: number;
}

export interface GameConfig {
  initialSize: number;
  maxSize: number;
  initialInterval: number;
  minInterval: number;
  intervalReduction: number;
  sizeIncreaseThreshold: number;
}
