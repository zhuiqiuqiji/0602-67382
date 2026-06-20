import { reactive, watch } from 'vue'
import { PHYSICS_CONFIG } from '@/lib/gameTypes'
import type { TrainingType } from '@/lib/gameTypes'

const STORAGE_KEY = 'hotdog-player-attributes-v2'

export interface PlayerState {
  stomachLevel: number
  chewLevel: number
  willpowerLevel: number
  stomachExp: number
  chewExp: number
  willpowerExp: number
}

function loadFromStorage(): PlayerState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const data = JSON.parse(raw)
      return {
        stomachLevel: data.stomachLevel ?? 1,
        chewLevel: data.chewLevel ?? 1,
        willpowerLevel: data.willpowerLevel ?? 1,
        stomachExp: data.stomachExp ?? 0,
        chewExp: data.chewExp ?? 0,
        willpowerExp: data.willpowerExp ?? 0,
      }
    }
  } catch {}
  return {
    stomachLevel: 1,
    chewLevel: 1,
    willpowerLevel: 1,
    stomachExp: 0,
    chewExp: 0,
    willpowerExp: 0,
  }
}

const state = reactive<PlayerState>(loadFromStorage())

watch(
  state,
  (val) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(val))
  },
  { deep: true },
)

export function usePlayer() {
  function getStomachCapacity(): number {
    return (
      PHYSICS_CONFIG.BASE_STOMACH_CAPACITY +
      state.stomachLevel * PHYSICS_CONFIG.STOMACH_PER_LEVEL
    )
  }

  function getChewEfficiency(): number {
    return 1 + (state.chewLevel - 1) * PHYSICS_CONFIG.CHEW_EFFICIENCY_BONUS_PER_LEVEL
  }

  function getChewMinInterval(): number {
    return Math.max(
      PHYSICS_CONFIG.CHEW_MIN_INTERVAL,
      PHYSICS_CONFIG.CHEW_SPEED_BASE_INTERVAL - (state.chewLevel - 1) * 10,
    )
  }

  function getSwallowSpeedMultiplier(): number {
    return Math.max(
      0.3,
      1 - (state.willpowerLevel - 1) * PHYSICS_CONFIG.SWALLOW_SPEED_FACTOR,
    )
  }

  function getDigestRate(): number {
    return (
      PHYSICS_CONFIG.DIGEST_RATE_BASE +
      (state.willpowerLevel - 1) * PHYSICS_CONFIG.DIGEST_RATE_BONUS_PER_LEVEL
    )
  }

  function getChokeChance(chewRatio: number): number {
    if (chewRatio >= 1) return 0
    const lack = 1 - chewRatio
    const base = lack * 5
    const reduction = (state.willpowerLevel - 1) * 0.1
    return Math.max(0, base - reduction)
  }

  function getExp(attr: TrainingType): number {
    switch (attr) {
      case 'stomach':
        return state.stomachExp
      case 'chew':
        return state.chewExp
      case 'willpower':
        return state.willpowerExp
    }
  }

  function getLevel(attr: TrainingType): number {
    switch (attr) {
      case 'stomach':
        return state.stomachLevel
      case 'chew':
        return state.chewLevel
      case 'willpower':
        return state.willpowerLevel
    }
  }

  function addExp(attr: TrainingType, amount: number): { leveledUp: boolean; oldLevel: number; newLevel: number } {
    const oldLevel = getLevel(attr)
    let leveledUp = false

    if (oldLevel >= PHYSICS_CONFIG.MAX_ATTRIBUTE_LEVEL) {
      return { leveledUp: false, oldLevel, newLevel: oldLevel }
    }

    switch (attr) {
      case 'stomach':
        state.stomachExp += amount
        while (state.stomachExp >= PHYSICS_CONFIG.EXP_PER_LEVEL && state.stomachLevel < PHYSICS_CONFIG.MAX_ATTRIBUTE_LEVEL) {
          state.stomachExp -= PHYSICS_CONFIG.EXP_PER_LEVEL
          state.stomachLevel++
          leveledUp = true
        }
        break
      case 'chew':
        state.chewExp += amount
        while (state.chewExp >= PHYSICS_CONFIG.EXP_PER_LEVEL && state.chewLevel < PHYSICS_CONFIG.MAX_ATTRIBUTE_LEVEL) {
          state.chewExp -= PHYSICS_CONFIG.EXP_PER_LEVEL
          state.chewLevel++
          leveledUp = true
        }
        break
      case 'willpower':
        state.willpowerExp += amount
        while (state.willpowerExp >= PHYSICS_CONFIG.EXP_PER_LEVEL && state.willpowerLevel < PHYSICS_CONFIG.MAX_ATTRIBUTE_LEVEL) {
          state.willpowerExp -= PHYSICS_CONFIG.EXP_PER_LEVEL
          state.willpowerLevel++
          leveledUp = true
        }
        break
    }

    return { leveledUp, oldLevel, newLevel: getLevel(attr) }
  }

  function getExpProgress(attr: TrainingType): number {
    const exp = getExp(attr)
    if (getLevel(attr) >= PHYSICS_CONFIG.MAX_ATTRIBUTE_LEVEL) return 1
    return exp / PHYSICS_CONFIG.EXP_PER_LEVEL
  }

  function resetAttributes() {
    state.stomachLevel = 1
    state.chewLevel = 1
    state.willpowerLevel = 1
    state.stomachExp = 0
    state.chewExp = 0
    state.willpowerExp = 0
  }

  return {
    state,
    getStomachCapacity,
    getChewEfficiency,
    getChewMinInterval,
    getSwallowSpeedMultiplier,
    getDigestRate,
    getChokeChance,
    getExp,
    getLevel,
    addExp,
    getExpProgress,
    resetAttributes,
  }
}
