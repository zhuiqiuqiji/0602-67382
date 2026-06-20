import { reactive } from 'vue'
import { GamePhase, MouthState, FOODS, PHYSICS_CONFIG, FoodType, GameMode, getRank } from '@/lib/gameTypes'
import type { FoodConfig, AIOpponent } from '@/lib/gameTypes'
import { usePlayer } from '@/composables/usePlayer'

export interface OpponentProgress {
  opponent: AIOpponent
  score: number
  currentBites: number
  stomachLevel: number
  isChoking: boolean
  isDrinking: boolean
}

export interface GameResult {
  score: number
  itemsEaten: number
  timeUsed: number
  opponents: OpponentProgress[]
  playerRank: number
}

function createBaseState(foodType: FoodType) {
  const food = FOODS[foodType]
  return {
    foodType,
    itemsEaten: 0,
    score: 0,
    currentBites: 0,
    timeRemaining: 600 as number,
    phase: GamePhase.IDLE as GamePhase,
    mouthState: MouthState.EMPTY as MouthState,
    chewCount: 0,
    chewRequired: food.chewPerBite,
    swallowCooldownMs: 0,
    waterLevel: food.waterMax as number,
    isChoking: false,
    chokingTimerRemaining: 0,
    chompAnim: false,
    swallowAnim: false,
    drinkAnim: false,
    chokeAnim: false,
    floatingTexts: [] as { id: number; text: string; x: number; y: number }[],
    comboCount: 0,
    maxCombo: 0,
    stomachLevel: 0,
    lastChewMs: 0,
    opponents: [] as OpponentProgress[],
    mode: GameMode.QUICK as GameMode,
    gameDuration: 600,
  }
}

const state = reactive(createBaseState(FoodType.HOTDOG))
let gameTimer: ReturnType<typeof setInterval> | null = null
let swallowCooldownTimer: ReturnType<typeof setTimeout> | null = null
let chokingTimer: ReturnType<typeof setTimeout> | null = null
let drinkTimer: ReturnType<typeof setTimeout> | null = null
let stomachDigestTimer: ReturnType<typeof setInterval> | null = null
let aiTickTimer: ReturnType<typeof setInterval> | null = null
let floatIdCounter = 0

function cleanupAllTimers() {
  if (gameTimer) { clearInterval(gameTimer); gameTimer = null }
  if (swallowCooldownTimer) { clearTimeout(swallowCooldownTimer); swallowCooldownTimer = null }
  if (chokingTimer) { clearTimeout(chokingTimer); chokingTimer = null }
  if (drinkTimer) { clearTimeout(drinkTimer); drinkTimer = null }
  if (stomachDigestTimer) { clearInterval(stomachDigestTimer); stomachDigestTimer = null }
  if (aiTickTimer) { clearInterval(aiTickTimer); aiTickTimer = null }
}

export function useGame() {
  const player = usePlayer()

  function getFood(): FoodConfig {
    return FOODS[state.foodType]
  }

  function getStomachCapacity(): number {
    return player.getStomachCapacity()
  }

  function getStomachRatio(): number {
    return state.stomachLevel / getStomachCapacity()
  }

  function isStomachFull(): boolean {
    const food = getFood()
    return state.stomachLevel + food.stomachPerBite > getStomachCapacity()
  }

  function canBite() {
    return (
      state.phase === GamePhase.PLAYING &&
      state.mouthState === MouthState.EMPTY &&
      !state.isChoking &&
      state.swallowCooldownMs <= 0 &&
      !isStomachFull()
    )
  }

  function canChew() {
    if (state.phase !== GamePhase.PLAYING) return false
    if (state.isChoking) return false
    if (state.mouthState !== MouthState.BITTEN && state.mouthState !== MouthState.CHEWING) return false
    const now = Date.now()
    return now - state.lastChewMs >= player.getChewMinInterval()
  }

  function canSwallow() {
    return (
      state.phase === GamePhase.PLAYING &&
      state.chewCount >= getFood().minChewToSwallow &&
      (state.mouthState === MouthState.BITTEN ||
        state.mouthState === MouthState.CHEWING ||
        state.mouthState === MouthState.READY_TO_SWALLOW) &&
      state.swallowCooldownMs <= 0 &&
      !state.isChoking
    )
  }

  function canDrink() {
    return (
      state.phase === GamePhase.PLAYING &&
      state.mouthState === MouthState.EMPTY &&
      state.waterLevel > 0 &&
      !state.isChoking
    )
  }

  const isReadyToSwallow = () => state.chewCount >= getFood().chewPerBite

  function getChewProgress() {
    return Math.min(state.chewCount / getFood().chewPerBite, 1)
  }

  function getHotDogProgress() {
    return state.currentBites / getFood().bitesPerItem
  }

  function getTimeDisplay() {
    const mins = Math.floor(state.timeRemaining / 60)
    const secs = Math.floor(state.timeRemaining % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  function isTimeLow() {
    return state.timeRemaining <= 60
  }

  function getSwallowCooldownDisplay() {
    if (state.swallowCooldownMs <= 0) return ''
    const secs = state.swallowCooldownMs / 1000
    return secs.toFixed(1) + 's'
  }

  function addFloatingText(text: string, x: number, y: number) {
    const id = floatIdCounter++
    state.floatingTexts.push({ id, text, x, y })
    setTimeout(() => {
      state.floatingTexts = state.floatingTexts.filter((t) => t.id !== id)
    }, 800)
  }

  function startSwallowCooldown() {
    const food = getFood()
    const baseCooldown = food.swallowCooldownMs
    const multiplier = player.getSwallowSpeedMultiplier()
    const actualCooldown = Math.round(baseCooldown * multiplier)

    state.swallowCooldownMs = actualCooldown
    if (swallowCooldownTimer) clearTimeout(swallowCooldownTimer)

    const startTime = Date.now()
    const duration = actualCooldown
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

  function initAI(opponents: AIOpponent[]) {
    state.opponents = opponents.map((o) => ({
      opponent: o,
      score: 0,
      currentBites: 0,
      stomachLevel: 0,
      isChoking: false,
      isDrinking: false,
    }))
  }

  function simulateAIStep(food: FoodConfig, aiStomachCap: number, willpower: number, chewSpd: number, chokeR: number, waterFrq: number) {
    return {
      doBite: false,
      doChew: false,
      doSwallow: false,
      doDrink: false,
      doChoke: false,
    }
  }

  function startGame(opts: { foodType?: FoodType; opponents?: AIOpponent[]; mode?: GameMode; duration?: number } = {}) {
    cleanupAllTimers()

    const foodType = opts.foodType ?? state.foodType
    const mode = opts.mode ?? GameMode.QUICK
    const duration = opts.duration ?? 600
    const opponents = opts.opponents ?? []

    const newState = createBaseState(foodType)
    newState.phase = GamePhase.PLAYING
    newState.mode = mode
    newState.gameDuration = duration
    newState.timeRemaining = duration

    Object.assign(state, newState)
    initAI(opponents)

    gameTimer = setInterval(() => {
      if (state.phase === GamePhase.PLAYING) {
        state.timeRemaining -= 1
        if (state.timeRemaining <= 0) {
          state.timeRemaining = 0
          endGame()
        }
      }
    }, 1000)

    stomachDigestTimer = setInterval(() => {
      if (state.phase === GamePhase.PLAYING) {
        const digest = player.getDigestRate()
        state.stomachLevel = Math.max(0, state.stomachLevel - digest)
      }
    }, 1000)

    if (state.opponents.length > 0) {
      aiTickTimer = setInterval(() => {
        if (state.phase !== GamePhase.PLAYING) return
        tickAI()
      }, 500)
    }
  }

  function tickAI() {
    const food = getFood()
    for (const op of state.opponents) {
      if (op.isChoking) continue
      if (op.isDrinking) continue

      const o = op.opponent
      const aiStomachCap = 100 + o.stomachCapacity * 10
      const chewPerTick = o.chewSpeed / 5

      if (op.stomachLevel > aiStomachCap * 0.9) {
        op.stomachLevel = Math.max(0, op.stomachLevel - (0.5 + o.willpower * 0.1))
        continue
      }

      if (Math.random() < o.waterFrequency * 0.1) {
        op.isDrinking = true
        setTimeout(() => {
          op.isDrinking = false
        }, food.waterDrinkTimeMs)
        continue
      }

      if (op.currentBites > 0) {
        if (op.currentBites >= food.chewPerBite) {
          if (Math.random() < o.chokeRate * 0.1) {
            op.isChoking = true
            setTimeout(() => {
              op.isChoking = false
            }, food.chokingDurationMs)
            continue
          }
          op.currentBites = 0
          op.stomachLevel += food.stomachPerBite
          op.score += food.scorePerItem / food.bitesPerItem
        } else {
          op.currentBites = Math.min(food.chewPerBite, op.currentBites + chewPerTick)
        }
      } else {
        if (Math.random() < chewPerTick * 0.5) {
          op.currentBites = 0.1
          op.stomachLevel += food.stomachPerBite * 0
        }
      }

      if (Math.random() < 0.02) {
        op.stomachLevel = Math.max(0, op.stomachLevel - food.stomachPerBite)
        op.score += food.scorePerItem
        op.currentBites = 0
      }
    }
  }

  function biteHotDog() {
    if (!canBite()) return

    state.mouthState = MouthState.BITTEN
    state.chewCount = 0
    state.chompAnim = true
    setTimeout(() => { state.chompAnim = false }, 150)
    addFloatingText(getFood().emoji, 50, 60)
  }

  function chew() {
    if (!canChew()) return

    state.mouthState = MouthState.CHEWING
    state.lastChewMs = Date.now()

    const efficiency = player.getChewEfficiency()
    state.chewCount += efficiency
    state.chompAnim = true
    setTimeout(() => { state.chompAnim = false }, 150)

    if (state.chewCount >= getFood().chewPerBite) {
      state.chewCount = getFood().chewPerBite
      state.mouthState = MouthState.READY_TO_SWALLOW
    }
  }

  function swallow() {
    if (!canSwallow()) return

    const food = getFood()
    const chewRatio = Math.min(state.chewCount / food.chewPerBite, 1)
    const chokeChance = player.getChokeChance(chewRatio)

    if (Math.random() < chokeChance) {
      triggerChoking()
      return
    }

    state.mouthState = MouthState.SWALLOWING
    state.swallowAnim = true

    setTimeout(() => {
      state.swallowAnim = false
      state.currentBites++
      state.mouthState = MouthState.EMPTY
      state.chewCount = 0
      state.stomachLevel = Math.min(getStomachCapacity(), state.stomachLevel + food.stomachPerBite)
      startSwallowCooldown()
      state.comboCount++
      if (state.comboCount > state.maxCombo) {
        state.maxCombo = state.comboCount
      }

      if (state.currentBites >= food.bitesPerItem) {
        state.itemsEaten++
        state.score += food.scorePerItem
        state.currentBites = 0
        addFloatingText(`+${food.scorePerItem} ${food.emoji}`, 50, 40)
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
    if (
      state.mouthState !== MouthState.BITTEN &&
      state.mouthState !== MouthState.CHEWING &&
      state.mouthState !== MouthState.READY_TO_SWALLOW
    )
      return

    if (state.swallowCooldownMs > 0) return

    if (state.chewCount < getFood().minChewToSwallow) {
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
    const duration = getFood().chokingDurationMs
    chokingTimer = setTimeout(() => {
      state.isChoking = false
      state.chokeAnim = false
      state.chokingTimerRemaining = 0
    }, duration)

    let chokeCountdown = duration / 1000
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
    state.waterLevel -= 1
    state.drinkAnim = true

    const food = getFood()
    if (drinkTimer) clearTimeout(drinkTimer)
    drinkTimer = setTimeout(() => {
      state.drinkAnim = false
      state.mouthState = MouthState.EMPTY
      const reduced = state.swallowCooldownMs - food.waterBoostMs
      state.swallowCooldownMs = Math.max(0, reduced)
      if (state.swallowCooldownMs <= 0 && swallowCooldownTimer) {
        clearTimeout(swallowCooldownTimer)
        swallowCooldownTimer = null
      }
      addFloatingText('💧 喝水!', 75, 50)
    }, food.waterDrinkTimeMs)
  }

  function refillWater() {
    state.waterLevel = getFood().waterMax
  }

  function endGame() {
    state.phase = GamePhase.ENDED
    cleanupAllTimers()
  }

  function getResults(): GameResult {
    const playerScore = state.score
    const allScores = [
      { isPlayer: true, score: playerScore },
      ...state.opponents.map((op) => ({ isPlayer: false, score: op.score })),
    ].sort((a, b) => b.score - a.score)

    const playerRank = allScores.findIndex((s) => s.isPlayer) + 1

    return {
      score: state.score,
      itemsEaten: state.itemsEaten,
      timeUsed: state.gameDuration - state.timeRemaining,
      opponents: [...state.opponents],
      playerRank,
    }
  }

  function resetGame() {
    cleanupAllTimers()
    const fresh = createBaseState(state.foodType)
    Object.assign(state, fresh)
  }

  function getPlayerRank() {
    return getRank(state.itemsEaten)
  }

  return {
    state,
    getFood,
    getStomachCapacity,
    getStomachRatio,
    isStomachFull,
    canBite,
    canChew,
    canSwallow,
    canDrink,
    isReadyToSwallow,
    getChewProgress,
    getHotDogProgress,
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
    getResults,
    getRank: getPlayerRank,
  }
}
