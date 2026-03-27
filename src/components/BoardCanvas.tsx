import { useEffect, useRef } from 'react'
import {
  BLOCK_SIZE,
  BOARD_HEIGHT,
  BOARD_WIDTH,
  CELL_COLORS,
  HIDDEN_ROWS,
  PREVIEW_COLORS,
} from '../game/constants'
import type { ActivePiece, Board } from '../game/types'

type BoardCanvasProps = {
  activePiece: ActivePiece | null
  board: Board
  ghostPiece: ActivePiece | null
}

function drawBlock(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  alpha = 1,
) {
  const inset = 1
  context.save()
  context.globalAlpha = alpha
  context.fillStyle = color
  context.fillRect(x + inset, y + inset, BLOCK_SIZE - inset * 2, BLOCK_SIZE - inset * 2)
  context.strokeStyle = 'rgba(255, 255, 255, 0.18)'
  context.strokeRect(x + inset, y + inset, BLOCK_SIZE - inset * 2, BLOCK_SIZE - inset * 2)
  context.restore()
}

function drawPiece(
  context: CanvasRenderingContext2D,
  piece: ActivePiece,
  alpha = 1,
  colorOverride?: string,
) {
  piece.matrix.forEach((row, rowIndex) => {
    row.forEach((cell, colIndex) => {
      if (!cell) {
        return
      }

      const boardX = piece.x + colIndex
      const boardY = piece.y + rowIndex - HIDDEN_ROWS

      if (boardY < 0) {
        return
      }

      drawBlock(
        context,
        boardX * BLOCK_SIZE,
        boardY * BLOCK_SIZE,
        colorOverride ?? CELL_COLORS[piece.type],
        alpha,
      )
    })
  })
}

export function BoardCanvas({ activePiece, board, ghostPiece }: BoardCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) {
      return
    }

    const context = canvas.getContext('2d')
    if (!context) {
      return
    }

    context.clearRect(0, 0, canvas.width, canvas.height)
    context.fillStyle = '#08111f'
    context.fillRect(0, 0, canvas.width, canvas.height)

    for (let row = 0; row < BOARD_HEIGHT; row += 1) {
      for (let col = 0; col < BOARD_WIDTH; col += 1) {
        context.strokeStyle = 'rgba(137, 168, 207, 0.08)'
        context.strokeRect(col * BLOCK_SIZE, row * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE)
      }
    }

    board.slice(HIDDEN_ROWS).forEach((row, rowIndex) => {
      row.forEach((cell, colIndex) => {
        if (!cell) {
          return
        }

        drawBlock(context, colIndex * BLOCK_SIZE, rowIndex * BLOCK_SIZE, CELL_COLORS[cell])
      })
    })

    if (ghostPiece) {
      drawPiece(context, ghostPiece, 0.35, PREVIEW_COLORS[ghostPiece.type])
    }

    if (activePiece) {
      drawPiece(context, activePiece)
    }
  }, [activePiece, board, ghostPiece])

  return <canvas ref={canvasRef} className="board-canvas" width={BOARD_WIDTH * BLOCK_SIZE} height={BOARD_HEIGHT * BLOCK_SIZE} />
}
