import type { Matrix, TetrominoType } from './types'

export const BOARD_WIDTH = 10
export const BOARD_HEIGHT = 20
export const HIDDEN_ROWS = 2
export const TOTAL_ROWS = BOARD_HEIGHT + HIDDEN_ROWS
export const BLOCK_SIZE = 30

export const SCORE_TABLE = [0, 100, 300, 500, 800]
export const LINES_PER_LEVEL = 10

export const CELL_COLORS: Record<TetrominoType, string> = {
  I: '#6ce5e8',
  J: '#6d8bff',
  L: '#ffb14a',
  O: '#ffe66d',
  S: '#71d16f',
  T: '#ce82ff',
  Z: '#ff7070',
}

export const PREVIEW_COLORS: Record<TetrominoType, string> = {
  I: '#9ff0f2',
  J: '#9aacff',
  L: '#ffc678',
  O: '#fff099',
  S: '#9ce79b',
  T: '#e1b0ff',
  Z: '#ff9d9d',
}

export const TETROMINOES: Record<TetrominoType, Matrix> = {
  I: [
    [0, 0, 0, 0],
    [1, 1, 1, 1],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ],
  J: [
    [1, 0, 0],
    [1, 1, 1],
    [0, 0, 0],
  ],
  L: [
    [0, 0, 1],
    [1, 1, 1],
    [0, 0, 0],
  ],
  O: [
    [1, 1],
    [1, 1],
  ],
  S: [
    [0, 1, 1],
    [1, 1, 0],
    [0, 0, 0],
  ],
  T: [
    [0, 1, 0],
    [1, 1, 1],
    [0, 0, 0],
  ],
  Z: [
    [1, 1, 0],
    [0, 1, 1],
    [0, 0, 0],
  ],
}

export const WALL_KICK_OFFSETS = [
  [0, 0],
  [1, 0],
  [-1, 0],
  [0, -1],
  [2, 0],
  [-2, 0],
] as const
