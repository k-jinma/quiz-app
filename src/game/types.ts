export type TetrominoType = 'I' | 'J' | 'L' | 'O' | 'S' | 'T' | 'Z'

export type Cell = TetrominoType | null
export type Matrix = number[][]
export type Board = Cell[][]
export type GameStatus = 'playing' | 'paused' | 'gameOver'

export type ActivePiece = {
  matrix: Matrix
  rotation: number
  type: TetrominoType
  x: number
  y: number
}

export type GameState = {
  activePiece: ActivePiece | null
  board: Board
  canHold: boolean
  holdPiece: TetrominoType | null
  level: number
  lines: number
  queue: TetrominoType[]
  score: number
  status: GameStatus
}
