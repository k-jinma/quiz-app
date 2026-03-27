import {
  BOARD_WIDTH,
  LINES_PER_LEVEL,
  SCORE_TABLE,
  TETROMINOES,
  TOTAL_ROWS,
  WALL_KICK_OFFSETS,
} from './constants'
import type { ActivePiece, Board, Cell, GameState, Matrix, TetrominoType } from './types'

function rotateMatrix(matrix: Matrix, direction: 1 | -1) {
  const size = matrix.length
  const rotated = Array.from({ length: size }, () => Array(size).fill(0))

  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      if (direction === 1) {
        rotated[col][size - 1 - row] = matrix[row][col]
      } else {
        rotated[size - 1 - col][row] = matrix[row][col]
      }
    }
  }

  return rotated
}

function createEmptyRow(): Cell[] {
  return Array.from({ length: BOARD_WIDTH }, () => null)
}

function createEmptyBoard(): Board {
  return Array.from({ length: TOTAL_ROWS }, createEmptyRow)
}

function cloneBoard(board: Board): Board {
  return board.map((row) => [...row])
}

function shuffleBag() {
  const bag = Object.keys(TETROMINOES) as TetrominoType[]

  for (let index = bag.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    ;[bag[index], bag[swapIndex]] = [bag[swapIndex], bag[index]]
  }

  return bag
}

function ensureQueue(queue: TetrominoType[]) {
  const nextQueue = [...queue]
  while (nextQueue.length < 7) {
    nextQueue.push(...shuffleBag())
  }
  return nextQueue
}

function createPiece(type: TetrominoType): ActivePiece {
  const matrix = TETROMINOES[type].map((row) => [...row])
  return {
    matrix,
    rotation: 0,
    type,
    x: Math.floor((BOARD_WIDTH - matrix[0].length) / 2),
    y: 0,
  }
}

function collides(board: Board, piece: ActivePiece, deltaX = 0, deltaY = 0, matrix = piece.matrix) {
  for (let row = 0; row < matrix.length; row += 1) {
    for (let col = 0; col < matrix[row].length; col += 1) {
      if (!matrix[row][col]) {
        continue
      }

      const x = piece.x + col + deltaX
      const y = piece.y + row + deltaY

      if (x < 0 || x >= BOARD_WIDTH || y >= TOTAL_ROWS) {
        return true
      }

      if (y >= 0 && board[y][x]) {
        return true
      }
    }
  }

  return false
}

function mergePiece(board: Board, piece: ActivePiece) {
  const nextBoard = cloneBoard(board)

  piece.matrix.forEach((row, rowIndex) => {
    row.forEach((cell, colIndex) => {
      if (!cell) {
        return
      }

      const targetY = piece.y + rowIndex
      const targetX = piece.x + colIndex

      if (targetY >= 0) {
        nextBoard[targetY][targetX] = piece.type
      }
    })
  })

  return nextBoard
}

function clearLines(board: Board) {
  const keptRows = board.filter((row) => row.some((cell) => cell === null))
  const cleared = board.length - keptRows.length
  const padding: Board = Array.from({ length: cleared }, createEmptyRow)
  const nextBoard: Board = [...padding, ...keptRows]

  return { cleared, nextBoard }
}

function calculateScore(linesCleared: number, level: number) {
  return SCORE_TABLE[linesCleared] * level
}

function spawnNextPiece(state: GameState): GameState {
  const queue = ensureQueue(state.queue)
  const [nextType, ...rest] = queue
  const activePiece = createPiece(nextType)

  if (collides(state.board, activePiece)) {
    return {
      ...state,
      activePiece,
      queue: rest,
      status: 'gameOver' as const,
    }
  }

  return {
    ...state,
    activePiece,
    queue: rest,
  }
}

function lockPiece(state: GameState): GameState {
  if (!state.activePiece) {
    return state
  }

  const mergedBoard = mergePiece(state.board, state.activePiece)
  const { cleared, nextBoard } = clearLines(mergedBoard)
  const nextLines = state.lines + cleared
  const nextLevel = Math.floor(nextLines / LINES_PER_LEVEL) + 1
  const nextScore = state.score + calculateScore(cleared, state.level)

  return spawnNextPiece({
    ...state,
    activePiece: null,
    board: nextBoard,
    canHold: true,
    level: nextLevel,
    lines: nextLines,
    score: nextScore,
  })
}

export function createInitialState(): GameState {
  const seedState: GameState = {
    activePiece: null,
    board: createEmptyBoard(),
    canHold: true,
    holdPiece: null,
    level: 1,
    lines: 0,
    queue: ensureQueue([]),
    score: 0,
    status: 'playing',
  }

  return spawnNextPiece(seedState)
}

export function getDropInterval(level: number) {
  return Math.max(120, 900 - (level - 1) * 70)
}

export function getGhostPiece(state: GameState) {
  if (!state.activePiece) {
    return null
  }

  const ghost = { ...state.activePiece, matrix: state.activePiece.matrix.map((row) => [...row]) }
  while (!collides(state.board, ghost, 0, 1)) {
    ghost.y += 1
  }
  return ghost
}

export function movePiece(state: GameState, direction: -1 | 1) {
  if (state.status !== 'playing' || !state.activePiece) {
    return state
  }

  if (collides(state.board, state.activePiece, direction, 0)) {
    return state
  }

  return {
    ...state,
    activePiece: {
      ...state.activePiece,
      x: state.activePiece.x + direction,
    },
  }
}

export function rotatePiece(state: GameState, direction: 1 | -1) {
  if (state.status !== 'playing' || !state.activePiece) {
    return state
  }

  const rotated = rotateMatrix(state.activePiece.matrix, direction)
  for (const [offsetX, offsetY] of WALL_KICK_OFFSETS) {
    if (!collides(state.board, state.activePiece, offsetX, offsetY, rotated)) {
      return {
        ...state,
        activePiece: {
          ...state.activePiece,
          matrix: rotated,
          rotation: (state.activePiece.rotation + direction + 4) % 4,
          x: state.activePiece.x + offsetX,
          y: state.activePiece.y + offsetY,
        },
      }
    }
  }

  return state
}

export function softDrop(state: GameState) {
  if (state.status !== 'playing' || !state.activePiece) {
    return state
  }

  if (collides(state.board, state.activePiece, 0, 1)) {
    return lockPiece(state)
  }

  return {
    ...state,
    activePiece: {
      ...state.activePiece,
      y: state.activePiece.y + 1,
    },
    score: state.score + 1,
  }
}

export function hardDrop(state: GameState) {
  if (state.status !== 'playing' || !state.activePiece) {
    return state
  }

  let distance = 0
  let activePiece = { ...state.activePiece, matrix: state.activePiece.matrix.map((row) => [...row]) }

  while (!collides(state.board, activePiece, 0, 1)) {
    activePiece = {
      ...activePiece,
      y: activePiece.y + 1,
    }
    distance += 1
  }

  return lockPiece({
    ...state,
    activePiece,
    score: state.score + distance * 2,
  })
}

export function holdPiece(state: GameState) {
  if (state.status !== 'playing' || !state.activePiece || !state.canHold) {
    return state
  }

  const heldType = state.activePiece.type

  if (state.holdPiece) {
    const swappedPiece = createPiece(state.holdPiece)
    if (collides(state.board, swappedPiece)) {
      return state
    }

    return {
      ...state,
      activePiece: swappedPiece,
      canHold: false,
      holdPiece: heldType,
    }
  }

  return spawnNextPiece({
    ...state,
    activePiece: null,
    canHold: false,
    holdPiece: heldType,
  })
}

export function tickGame(state: GameState) {
  if (state.status !== 'playing' || !state.activePiece) {
    return state
  }

  if (collides(state.board, state.activePiece, 0, 1)) {
    return lockPiece(state)
  }

  return {
    ...state,
    activePiece: {
      ...state.activePiece,
      y: state.activePiece.y + 1,
    },
  }
}

export function togglePause(state: GameState): GameState {
  if (state.status === 'gameOver') {
    return state
  }

  return {
    ...state,
    status: state.status === 'paused' ? 'playing' : 'paused',
  }
}
