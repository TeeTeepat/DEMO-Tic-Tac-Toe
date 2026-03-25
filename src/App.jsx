import { useState, useEffect, useCallback } from 'react'
import PropTypes from 'prop-types'
import { checkWinner, getAIMove } from './utils/ai'
import { sounds } from './utils/sounds'
import styles from './App.module.css'

const DIFFICULTIES = ['easy', 'medium', 'hard']

function Square({ value, onClick, winning, disabled }) {
  return (
    <button
      className={`${styles.square} ${value ? styles[value.toLowerCase()] : ''} ${winning ? styles.winning : ''} ${disabled ? styles.disabled : ''}`}
      onClick={onClick}
      disabled={disabled}
      aria-label={value || 'empty'}
    >
      <span className={value ? styles.piece : ''}>{value}</span>
    </button>
  )
}

Square.propTypes = {
  value: PropTypes.string,
  onClick: PropTypes.func.isRequired,
  winning: PropTypes.bool,
  disabled: PropTypes.bool,
}

export default function App() {
  const [board, setBoard] = useState(Array(9).fill(null))
  const [isXTurn, setIsXTurn] = useState(true)
  const [difficulty, setDifficulty] = useState('hard')
  const [gameState, setGameState] = useState('playing') // playing | won | lost | draw
  const [winLine, setWinLine] = useState([])
  const [celebrating, setCelebrating] = useState(false)
  const [scores, setScores] = useState({ X: 0, O: 0, draws: 0 })

  const resetGame = useCallback(() => {
    setBoard(Array(9).fill(null))
    setIsXTurn(true)
    setGameState('playing')
    setWinLine([])
    setCelebrating(false)
  }, [])

  const handleClick = useCallback((i) => {
    if (board[i] || gameState !== 'playing' || !isXTurn) return
    const next = [...board]
    next[i] = 'X'
    sounds.move()
    setBoard(next)
    setIsXTurn(false)
  }, [board, gameState, isXTurn])

  // Check winner after every board change
  useEffect(() => {
    const result = checkWinner(board)
    if (result) {
      setWinLine(result.line)
      setCelebrating(true)
      if (result.winner === 'X') {
        setGameState('won')
        setScores(s => ({ ...s, X: s.X + 1 }))
        sounds.win()
      } else {
        setGameState('lost')
        setScores(s => ({ ...s, O: s.O + 1 }))
        sounds.lose()
      }
      return
    }
    if (board.every(Boolean)) {
      setGameState('draw')
      setScores(s => ({ ...s, draws: s.draws + 1 }))
      sounds.draw()
      return
    }
    // AI move
    if (!isXTurn && gameState === 'playing') {
      const t = setTimeout(() => {
        const move = getAIMove([...board], difficulty)
        if (move !== -1) {
          const next = [...board]
          next[move] = 'O'
          sounds.move()
          setBoard(next)
          setIsXTurn(true)
        }
      }, 350)
      return () => clearTimeout(t)
    }
  }, [board, isXTurn, gameState, difficulty])

  const status =
    gameState === 'won' ? '🎉 You win!' :
    gameState === 'lost' ? '🤖 CPU wins!' :
    gameState === 'draw' ? "🤝 It's a draw!" :
    isXTurn ? 'Your turn (X)' : 'CPU thinking…'

  return (
    <div className={styles.app}>
      <h1 className={styles.title}>Tic-Tac-Toe</h1>

      <div className={styles.difficulty}>
        {DIFFICULTIES.map(d => (
          <button
            key={d}
            className={`${styles.diffBtn} ${difficulty === d ? styles.active : ''}`}
            onClick={() => { setDifficulty(d); resetGame() }}
          >
            {d.charAt(0).toUpperCase() + d.slice(1)}
          </button>
        ))}
      </div>

      <div className={styles.scores}>
        <span className={styles.scoreX}>You: {scores.X}</span>
        <span className={styles.scoreDraw}>Draw: {scores.draws}</span>
        <span className={styles.scoreO}>CPU: {scores.O}</span>
      </div>

      <div className={`${styles.status} ${celebrating ? styles.celebrate : ''}`}>
        {status}
      </div>

      <div className={styles.board}>
        {board.map((v, i) => (
          <Square
            key={i}
            value={v}
            onClick={() => handleClick(i)}
            winning={winLine.includes(i)}
            disabled={!!v || gameState !== 'playing' || !isXTurn}
          />
        ))}
      </div>

      <button className={styles.reset} onClick={resetGame}>
        New Game
      </button>
    </div>
  )
}
