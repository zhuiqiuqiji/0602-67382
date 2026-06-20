import { reactive } from 'vue'
import { AI_OPPONENTS } from '@/lib/gameTypes'
import type { AIOpponent, TournamentState } from '@/lib/gameTypes'

function buildBracket(): (AIOpponent | 'player' | null)[][] {
  const shuffled = [...AI_OPPONENTS].sort(() => Math.random() - 0.5)
  const ai7 = shuffled.slice(0, 7)

  const round1: (AIOpponent | 'player' | null)[] = [
    'player',
    ai7[0],
    ai7[1],
    ai7[2],
    ai7[3],
    ai7[4],
    ai7[5],
    ai7[6],
  ]
  const round2: (AIOpponent | 'player' | null)[] = [null, null, null, null]
  const round3: (AIOpponent | 'player' | null)[] = [null, null]
  const round4: (AIOpponent | 'player' | null)[] = [null]

  return [round1, round2, round3, round4]
}

const state = reactive<TournamentState>({
  round: 0,
  bracket: buildBracket(),
  currentMatch: 0,
  playerWon: false,
})

export function useTournament() {
  function startTournament() {
    state.round = 0
    state.currentMatch = 0
    state.playerWon = false
    state.bracket = buildBracket()
  }

  function getCurrentOpponent(): AIOpponent | null {
    const bracket = state.bracket[state.round]
    if (state.round === 0) {
      const playerIndex = bracket.indexOf('player')
      const matchIndex = playerIndex
      const opponentIndex = playerIndex % 2 === 0 ? playerIndex + 1 : playerIndex - 1
      const opponent = bracket[opponentIndex]
      if (opponent && opponent !== 'player') return opponent as AIOpponent
    } else {
      for (let i = 0; i < bracket.length; i++) {
        if (bracket[i] === 'player') {
          const opponentIndex = i % 2 === 0 ? i + 1 : i - 1
          const opponent = bracket[opponentIndex]
          if (opponent && opponent !== 'player') return opponent as AIOpponent
        }
      }
    }
    return null
  }

  function getRoundName(): string {
    const names = ['1/4决赛', '半决赛', '决赛', '冠军']
    return names[state.round] ?? ''
  }

  function advanceRound(playerWon: boolean): boolean {
    state.playerWon = playerWon
    if (!playerWon) return false

    const currentRound = state.round
    const currentBracket = state.bracket[currentRound]
    const playerIndex = currentBracket.indexOf('player')
    if (playerIndex < 0) return false

    const nextIndex = Math.floor(playerIndex / 2)
    if (state.round + 1 < state.bracket.length) {
      state.bracket[state.round + 1][nextIndex] = 'player'

      for (let i = 0; i < currentBracket.length; i += 2) {
        if (i === playerIndex || i + 1 === playerIndex) continue
        const winner = Math.random() < 0.5 ? i : i + 1
        const winnerSlot = Math.floor(i / 2)
        if (state.bracket[state.round + 1][winnerSlot] === null) {
          state.bracket[state.round + 1][winnerSlot] = currentBracket[winner]
        }
      }
    }

    state.round++
    if (state.round >= state.bracket.length) {
      return true
    }

    state.currentMatch = 0
    return false
  }

  function isComplete(): boolean {
    return state.round >= state.bracket.length
  }

  function isStarted(): boolean {
    return state.bracket.length > 0
  }

  function isFinished(): boolean {
    return isComplete()
  }

  function isChampion(): boolean {
    return isComplete() && state.playerWon
  }

  function reset() {
    state.round = 0
    state.currentMatch = 0
    state.playerWon = false
    state.bracket = buildBracket()
  }

  return {
    state,
    startTournament,
    getCurrentOpponent,
    getRoundName,
    advanceRound,
    isComplete,
    isStarted,
    isFinished,
    isChampion,
    reset,
  }
}
