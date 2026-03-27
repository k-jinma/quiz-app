import { PREVIEW_COLORS, TETROMINOES } from '../game/constants'
import type { TetrominoType } from '../game/types'

type MiniMatrixProps = {
  pieceType: TetrominoType | null
}

export function MiniMatrix({ pieceType }: MiniMatrixProps) {
  const matrix = pieceType ? TETROMINOES[pieceType] : null
  const previewColor = pieceType ? PREVIEW_COLORS[pieceType] : undefined

  return (
    <div className="mini-preview" aria-label={pieceType ? `${pieceType} preview` : 'empty preview'}>
      {matrix ? (
        matrix.map((row, rowIndex) => (
          <div key={`${pieceType}-${rowIndex}`} className="mini-row">
            {row.map((cell, cellIndex) => (
              <span
                key={`${pieceType}-${rowIndex}-${cellIndex}`}
                className={`mini-cell${cell ? ' filled' : ''}`}
                style={cell && previewColor ? { background: previewColor } : undefined}
              />
            ))}
          </div>
        ))
      ) : (
        <div className="mini-empty">-</div>
      )}
    </div>
  )
}
