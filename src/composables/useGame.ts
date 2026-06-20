import { reactive } from 'vue'
import { GamePhase, MouthState, GAME_CONFIG, getRank } from '@/lib/gameTypes'
import type { GameRank } from '@/lib/gameTypes'

const state = reactive({
  hotDogsEaten: 0,
  currentBites: 0,
  timeRemaining: GAME_CONFIG.GAME_DURATION as number,
  phase: GamePhase.IDLE as GamePhase,
  mouthState: MouthState.EMPTY as MouthState,
  chewCount: 0,
  chewRequired: GAME_CONFIG.CHEW_PER_BITE,
  swallowCooldownMs: 0,
  waterLevel: GAME_CONFIG.WATER_MAX as number,
  isChoking: false,
  chokingTimerRemaining: 0,
  chompAnim: false,
  swallowAnim: false,
  drinkAnim: false,
  chokeAnim: false,
  floatingTexts: [] as { id: number; text: string; x: number; y: number }[],
  comboCount: 0,
  maxCombo: 0,
})

let gameTimer: ReturnType<typeof setInterval> | null = null
let swallowCooldownTimer: ReturnType<typeof setTimeout> | null = null
let chokingTimer: ReturnType<typeof setTimeout> | null = null
let drinkTimer: ReturnType<typeof setTimeout> | null = null
let floatIdCounter = 0

export function useGame() {
  const canBite = () =>
    state.phase === GamePhase.PLAYING &&
    state.mouthState === MouthState.EMPTY &&
    !state.isChoking

  const canChew = () =>
    state.phase === GamePhase.PLAYING &&
    (state.mouthState === MouthState.BITTEN || state.mouthState === MouthState.CHEWING) &&
    !state.isChoking

  const canSwallow = () =>
    state.phase === GamePhase.PLAYING &&
    state.chewCount >= GAME_CONFIG.MIN_CHEW_TO_SWALLOW &&
    (state.mouthState === MouthState.BITTEN ||
      state.mouthState === MouthState.CHEWING ||
      state.mouthState === MouthState.READY_TO_SWALLOW) &&
    state.swallowCooldownMs <= 0 &&
    !state.isChoking

  const canDrink = () =>
    state.phase === GamePhase.PLAYING &&
    state.mouthState === MouthState.EMPTY &&
    state.waterLevel > 0 &&
    !state.isChoking

  const isReadyToSwallow = () => state.chewCount >= GAME_CONFIG.CHEW_PER_BITE

  const getChewProgress = () => Math.min(state.chewCount / GAME_CONFIG.CHEW_PER_BITE, 1)

  const getHotDogProgress = () => state.currentBites / GAME_CONFIG.BITES_PER_HOTDOG

  const getRank2 = (): GameRank => getRank(state.hotDogsEaten)

  const getTimeDisplay = () => {
    const mins = Math.floor(state.timeRemaining / 60)
    const secs = Math.floor(state.timeRemaining % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const isTimeLow = () => state.timeRemaining <= 60

  const getSwallowCooldownDisplay = () => {
    if (state.swallowCooldownMs <= 0) return ''
    const secs = state.swallowCooldownMs / 1000
    return secs.toFixed(1) + 's'
  }

  function addFloatingText(text: string, x: number, y: number) {
    const id = floatIdCounter++
    state.floatingTexts.push({ id, text, x, y })
    setTimeout(() => {
      state.floatingTexts = state.floatingTexts.filter(t => t.id !== id)
    }, 800)
  }

  function startSwallowCooldown() {
    state.swallowCooldownMs = GAME_CONFIG.SWALLOW_COOLDOWN
    if (swallowCooldownTimer) clearTimeout(swallowCooldownTimer)

    const startTime = Date.now()
    const duration = GAME_CONFIG.SWALLOW_COOLDOWN
    const tickInterval = 100

    const tick = () => {
      const elapsed = Date.now() - startTime
      state.swallowCooldownMs = Math.max(0, duration - elapsed)
      if (state.swallowCooldownMs > 0) {
        swallowCooldownTimer = setTimeout(tick, tickInterval)
      } else {
        swallowCooldownTimer = null
      }
    }
    swallowCooldownTimer = setTimeout(tick, tickInterval)
  }

  function startGame() {
    state.hotDogsEaten = 0
    state.currentBites = 0
    state.timeRemaining = GAME_CONFIG.GAME_DURATION
    state.phase = GamePhase.PLAYING
    state.mouthState = MouthState.EMPTY
    state.chewCount = 0
    state.swallowCooldownMs = 0
    state.waterLevel = GAME_CONFIG.WATER_MAX
    state.isChoking = false
    state.chokingTimerRemaining = 0
    state.comboCount = 0
    state.maxCombo = 0
    state.floatingTexts = []

    if (gameTimer) clearInterval(gameTimer)
    gameTimer = setInterval(() => {
      if (state.phase === GamePhase.PLAYING) {
        state.timeRemaining -= 1
        if (state.timeRemaining <= 0) {
          state.timeRemaining = 0
          endGame()
        }
      }
    }, 1000)
  }

  function biteHotDog() {
    if (!canBite()) return

    state.mouthState = MouthState.BITTEN
    state.chewCount = 0
    state.chompAnim = true
    setTimeout(() => { state.chompAnim = false }, 150)
    addFloatingText('🌭', 50, 60)
  }

  function chew() {
    if (!canChew()) return

    state.mouthState = MouthState.CHEWING
    state.chewCount++
    state.chompAnim = true
    setTimeout(() => { state.chompAnim = false }, 150)

    if (state.chewCount >= GAME_CONFIG.CHEW_PER_BITE) {
      state.mouthState = MouthState.READY_TO_SWALLOW
    }
  }

  function swallow() {
    if (!canSwallow()) return

    state.mouthState = MouthState.SWALLOWING
    state.swallowAnim = true

    setTimeout(() => {
      state.swallowAnim = false
      state.currentBites++
      state.mouthState = MouthState.EMPTY
      state.chewCount = 0
      startSwallowCooldown()
      state.comboCount++
      if (state.comboCount > state.maxCombo) {
        state.maxCombo = state.comboCount
      }

      if (state.currentBites >= GAME_CONFIG.BITES_PER_HOTDOG) {
        state.hotDogsEaten++
        state.currentBites = 0
        addFloatingText(`+1 🌭`, 50, 40)
        if (state.comboCount > 0 && state.comboCount % 5 === 0) {
          addFloatingText(`🔥${state.comboCount}连击!`, 50, 30)
        }
      } else {
        addFloatingText('😋', 50, 50)
      }
    }, 400)
  }

  function trySwallow() {
    if (state.phase !== GamePhase.PLAYING || state.isChoking) return
    if (state.mouthState !== MouthState.BITTEN &&
        state.mouthState !== MouthState.CHEWING &&
        state.mouthState !== MouthState.READY_TO_SWALLOW) return

    if (state.swallowCooldownMs > 0) return

    if (state.chewCount < GAME_CONFIG.MIN_CHEW_TO_SWALLOW) {
      triggerChoking()
      return
    }

    swallow()
  }

  function triggerChoking() {
    state.isChoking = true
    state.chokeAnim = true
    state.mouthState = MouthState.EMPTY
    state.chewCount = 0
    state.comboCount = 0
    addFloatingText('😵 噎住了!', 50, 45)

    if (chokingTimer) clearTimeout(chokingTimer)
    chokingTimer = setTimeout(() => {
      state.isChoking = false
      state.chokeAnim = false
      state.chokingTimerRemaining = 0
    }, GAME_CONFIG.CHOKING_DURATION)

    let chokeCountdown = GAME_CONFIG.CHOKING_DURATION / 1000
    state.chokingTimerRemaining = chokeCountdown
    const chokeInterval = setInterval(() => {
      chokeCountdown--
      state.chokingTimerRemaining = chokeCountdown
      if (chokeCountdown <= 0) {
        clearInterval(chokeInterval)
      }
    }, 1000)
  }

  function drinkWater() {
    if (!canDrink()) return

    state.mouthState = MouthState.DRINKING
    state.waterLevel -= GAME_CONFIG.WATER_REFILL_AMOUNT
    state.drinkAnim = true

    if (drinkTimer) clearTimeout(drinkTimer)
    drinkTimer = setTimeout(() => {
      state.drinkAnim = false
      state.mouthState = MouthState.EMPTY
      const reduced = state.swallowCooldownMs - GAME_CONFIG.WATER_SWALLOW_BOOST
      state.swallowCooldownMs = Math.max(0, reduced)
      if (state.swallowCooldownMs <= 0 && swallowCooldownTimer) {
        clearTimeout(swallowCooldownTimer)
        swallowCooldownTimer = null
      }
      addFloatingText('💧 喝水!', 75, 50)
    }, GAME_CONFIG.WATER_DRINK_TIME)
  }

  function refillWater() {
    state.waterLevel = GAME_CONFIG.WATER_MAX
  }

  function endGame() {
    state.phase = GamePhase.ENDED
    if (gameTimer) {
      clearInterval(gameTimer)
      gameTimer = null
    }
  }

  function resetGame() {
    if (gameTimer) { clearInterval(gameTimer); gameTimer = null }
    if (swallowCooldownTimer) { clearTimeout(swallowCooldownTimer); swallowCooldownTimer = null }
    if (chokingTimer) { clearTimeout(chokingTimer); chokingTimer = null }
    if (drinkTimer) { clearTimeout(drinkTimer); drinkTimer = null }

    state.hotDogsEaten = 0
    state.currentBites = 0
    state.timeRemaining = GAME_CONFIG.GAME_DURATION
    state.phase = GamePhase.IDLE
    state.mouthState = MouthState.EMPTY
    state.chewCount = 0
    state.swallowCooldownMs = 0
    state.waterLevel = GAME_CONFIG.WATER_MAX
    state.isChoking = false
    state.chokingTimerRemaining = 0
    state.comboCount = 0
    state.maxCombo = 0
    state.floatingTexts = []
  }

  return {
    state,
    canBite,
    canChew,
    canSwallow,
    canDrink,
    isReadyToSwallow,
    getChewProgress,
    getHotDogProgress,
    getRank: getRank2,
    getTimeDisplay,
    isTimeLow,
    getSwallowCooldownDisplay,
    startGame,
    biteHotDog,
    chew,
    trySwallow,
    drinkWater,
    refillWater,
    resetGame,
    endGame,
  }
}
