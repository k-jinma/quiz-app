import { useEffect, useRef, useState } from 'react'
import { BoardCanvas } from './components/BoardCanvas'
import { MiniMatrix } from './components/MiniMatrix'
import {
  createInitialState,
  getDropInterval,
  getGhostPiece,
  hardDrop,
  holdPiece,
  movePiece,
  rotatePiece,
  softDrop,
  tickGame,
  togglePause,
} from './game/engine'
import type { GameState } from './game/types'

function App() {
  const [game, setGame] = useState<GameState>(() => createInitialState())
  const frameRef = useRef<number | null>(null)
  const lastTimeRef = useRef<number | null>(null)
  const dropAccumulatorRef = useRef(0)
  const gameRef = useRef(game)

  useEffect(() => {
    gameRef.current = game
  }, [game])

  useEffect(() => {
    const step = (time: number) => {
      if (lastTimeRef.current === null) {
        lastTimeRef.current = time
      }

      const elapsed = time - lastTimeRef.current
      lastTimeRef.current = time
      dropAccumulatorRef.current += elapsed

      const current = gameRef.current
      if (current.status === 'playing') {
        const interval = getDropInterval(current.level)
        if (dropAccumulatorRef.current >= interval) {
          dropAccumulatorRef.current = 0
          const next = tickGame(current)
          gameRef.current = next
          setGame(next)
        }
      }

      frameRef.current = window.requestAnimationFrame(step)
    }

    frameRef.current = window.requestAnimationFrame(step)

    return () => {
      if (frameRef.current !== null) {
        window.cancelAnimationFrame(frameRef.current)
      }
    }
  }, [])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const handledKeys = [
        'ArrowLeft',
        'ArrowRight',
        'ArrowDown',
        'ArrowUp',
        'Space',
        'KeyZ',
        'KeyX',
        'KeyC',
        'ShiftLeft',
        'ShiftRight',
        'KeyP',
      ]

      if (handledKeys.includes(event.code)) {
        event.preventDefault()
      }

      let next: GameState = gameRef.current

      switch (event.code) {
        case 'ArrowLeft':
          next = movePiece(next, -1)
          break
        case 'ArrowRight':
          next = movePiece(next, 1)
          break
        case 'ArrowDown':
          next = softDrop(next)
          break
        case 'ArrowUp':
        case 'KeyX':
          next = rotatePiece(next, 1)
          break
        case 'KeyZ':
          next = rotatePiece(next, -1)
          break
        case 'Space':
          next = hardDrop(next)
          break
        case 'KeyC':
        case 'ShiftLeft':
        case 'ShiftRight':
          next = holdPiece(next)
          break
        case 'KeyP':
          next = togglePause(next)
          break
        default:
          return
      }

      if (next !== gameRef.current) {
        if (event.code === 'Space' || event.code === 'ArrowDown') {
          dropAccumulatorRef.current = 0
        }
        gameRef.current = next
        setGame(next)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const activeNext = game.queue[0] ?? null
  const ghostPiece = game.activePiece ? getGhostPiece(game) : null

  return (
    <main className="app-shell">
      <section className="game-layout">
        <aside className="side-panel">
          <div className="panel">
            <p className="eyebrow">Hold</p>
            <MiniMatrix pieceType={game.holdPiece} />
            <p className="hint">C / Shift</p>
          </div>

          <div className="panel score-panel">
            <p className="eyebrow">Score</p>
            <strong>{game.score.toLocaleString()}</strong>
            <div className="stat-row">
              <span>Level</span>
              <span>{game.level}</span>
            </div>
            <div className="stat-row">
              <span>Lines</span>
              <span>{game.lines}</span>
            </div>
            <div className="stat-row">
              <span>Speed</span>
              <span>{Math.max(1, 11 - Math.floor(getDropInterval(game.level) / 100))}</span>
            </div>
          </div>
        </aside>

        <section className="board-panel">
          <div className="board-header">
            <div>
              <p className="eyebrow">React Tetris</p>
              <h1>Modern-ish arcade loop</h1>
            </div>
            <button
              className="secondary-button"
              onClick={() => {
                const next = createInitialState()
                dropAccumulatorRef.current = 0
                lastTimeRef.current = null
                gameRef.current = next
                setGame(next)
              }}
              type="button"
            >
              Restart
            </button>
          </div>

          <div className="board-stack">
            <BoardCanvas board={game.board} activePiece={game.activePiece} ghostPiece={ghostPiece} />

            {game.status !== 'playing' ? (
              <div className="overlay">
                <h2>{game.status === 'paused' ? 'Paused' : 'Game Over'}</h2>
                <p>{game.status === 'paused' ? 'Press P to jump back in.' : 'Press Restart to play again.'}</p>
              </div>
            ) : null}
          </div>

          <div className="controls">
            <span>Move: ← →</span>
            <span>Rotate: ↑ / X / Z</span>
            <span>Drop: ↓ / Space</span>
            <span>Hold: C / Shift</span>
            <span>Pause: P</span>
          </div>
        </section>

        <aside className="side-panel">
          <div className="panel">
            <p className="eyebrow">Next</p>
            <MiniMatrix pieceType={activeNext} />
          </div>

          <div className="panel">
            <p className="eyebrow">How scoring works</p>
            <ul className="score-list">
              <li>Single: 100 x level</li>
              <li>Double: 300 x level</li>
              <li>Triple: 500 x level</li>
              <li>Tetris: 800 x level</li>
              <li>Soft drop: +1 / cell</li>
              <li>Hard drop: +2 / cell</li>
            </ul>
          </div>
        </aside>
      </section>
    </main>
  )
}

export default App
