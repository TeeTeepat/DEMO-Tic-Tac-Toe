const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
]

export function checkWinner(board) {
  for (const [a, b, c] of LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line: [a, b, c] }
    }
  }
  return null
}

function minimax(board, isMax, alpha, beta) {
  const result = checkWinner(board)
  if (result) return result.winner === 'O' ? 10 : -10
  if (board.every(Boolean)) return 0

  if (isMax) {
    let best = -Infinity
    for (let i = 0; i < 9; i++) {
      if (!board[i]) {
        board[i] = 'O'
        best = Math.max(best, minimax(board, false, alpha, beta))
        board[i] = null
        alpha = Math.max(alpha, best)
        if (beta <= alpha) break
      }
    }
    return best
  } else {
    let best = Infinity
    for (let i = 0; i < 9; i++) {
      if (!board[i]) {
        board[i] = 'X'
        best = Math.min(best, minimax(board, true, alpha, beta))
        board[i] = null
        beta = Math.min(beta, best)
        if (beta <= alpha) break
      }
    }
    return best
  }
}

export function getAIMove(board, difficulty) {
  const empty = board.map((v, i) => v ? null : i).filter(i => i !== null)
  if (!empty.length) return -1

  if (difficulty === 'easy') {
    return empty[Math.floor(Math.random() * empty.length)]
  }

  if (difficulty === 'medium') {
    // Block player wins, else random
    for (const i of empty) {
      const b = [...board]; b[i] = 'O'
      if (checkWinner(b)) return i
    }
    for (const i of empty) {
      const b = [...board]; b[i] = 'X'
      if (checkWinner(b)) return i
    }
    return empty[Math.floor(Math.random() * empty.length)]
  }

  // Hard: minimax
  let best = -Infinity, move = empty[0]
  for (const i of empty) {
    board[i] = 'O'
    const score = minimax(board, false, -Infinity, Infinity)
    board[i] = null
    if (score > best) { best = score; move = i }
  }
  return move
}
