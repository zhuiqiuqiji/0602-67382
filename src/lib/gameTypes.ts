export enum GamePhase {
  IDLE = 'IDLE',
  PLAYING = 'PLAYING',
  CHOKING = 'CHOKING',
  ENDED = 'ENDED',
}

export enum MouthState {
  EMPTY = 'EMPTY',
  BITTEN = 'BITTEN',
  CHEWING = 'CHEWING',
  READY_TO_SWALLOW = 'READY_TO_SWALLOW',
  SWALLOWING = 'SWALLOWING',
  DRINKING = 'DRINKING',
}

export enum FoodType {
  HOTDOG = 'hotdog',
  RAMEN = 'ramen',
  WING = 'wing',
  PIZZA = 'pizza',
}

export interface FoodConfig {
  id: FoodType
  emoji: string
  name: string
  bitesPerItem: number
  chewPerBite: number
  stomachPerBite: number
  swallowCooldownMs: number
  waterBoostMs: number
  scorePerItem: number
  minChewToSwallow: number
  chokingDurationMs: number
  waterDrinkTimeMs: number
  waterMax: number
}

export const FOODS: Record<FoodType, FoodConfig> = {
  [FoodType.HOTDOG]: {
    id: FoodType.HOTDOG,
    emoji: '🌭',
    name: '热狗',
    bitesPerItem: 3,
    chewPerBite: 4,
    stomachPerBite: 10,
    swallowCooldownMs: 1500,
    waterBoostMs: 800,
    scorePerItem: 1,
    minChewToSwallow: 2,
    chokingDurationMs: 3000,
    waterDrinkTimeMs: 2000,
    waterMax: 5,
  },
  [FoodType.RAMEN]: {
    id: FoodType.RAMEN,
    emoji: '🍜',
    name: '拉面',
    bitesPerItem: 4,
    chewPerBite: 2,
    stomachPerBite: 5,
    swallowCooldownMs: 800,
    waterBoostMs: 400,
    scorePerItem: 0.5,
    minChewToSwallow: 1,
    chokingDurationMs: 2000,
    waterDrinkTimeMs: 1500,
    waterMax: 5,
  },
  [FoodType.WING]: {
    id: FoodType.WING,
    emoji: '🍗',
    name: '鸡翅',
    bitesPerItem: 2,
    chewPerBite: 6,
    stomachPerBite: 15,
    swallowCooldownMs: 2500,
    waterBoostMs: 1200,
    scorePerItem: 2,
    minChewToSwallow: 3,
    chokingDurationMs: 4000,
    waterDrinkTimeMs: 2500,
    waterMax: 5,
  },
  [FoodType.PIZZA]: {
    id: FoodType.PIZZA,
    emoji: '🍕',
    name: '披萨',
    bitesPerItem: 3,
    chewPerBite: 5,
    stomachPerBite: 20,
    swallowCooldownMs: 2000,
    waterBoostMs: 1000,
    scorePerItem: 1.5,
    minChewToSwallow: 2,
    chokingDurationMs: 3500,
    waterDrinkTimeMs: 2000,
    waterMax: 5,
  },
}

export enum AIStyle {
  AGGRESSIVE = 'aggressive',
  STEADY = 'steady',
  STRATEGIC = 'strategic',
  NOVICE = 'novice',
  LEGENDARY = 'legendary',
  DARK_HORSE = 'dark_horse',
}

export interface AIOpponent {
  id: string
  name: string
  emoji: string
  style: AIStyle
  stomachCapacity: number
  chewSpeed: number
  willpower: number
  chokeRate: number
  waterFrequency: number
  description: string
}

export const AI_OPPONENTS: AIOpponent[] = [
  {
    id: 'lightning_li',
    name: '闪电李',
    emoji: '⚡',
    style: AIStyle.AGGRESSIVE,
    stomachCapacity: 5,
    chewSpeed: 9,
    willpower: 3,
    chokeRate: 0.2,
    waterFrequency: 0.1,
    description: '快攻型：疯狂咀嚼，偶尔噎住',
  },
  {
    id: 'steady_zhang',
    name: '稳王张',
    emoji: '🛡️',
    style: AIStyle.STEADY,
    stomachCapacity: 7,
    chewSpeed: 5,
    willpower: 8,
    chokeRate: 0.02,
    waterFrequency: 0.15,
    description: '稳健型：从不噎住，节奏均匀',
  },
  {
    id: 'strategic_wang',
    name: '策略王',
    emoji: '🧠',
    style: AIStyle.STRATEGIC,
    stomachCapacity: 8,
    chewSpeed: 5,
    willpower: 10,
    chokeRate: 0.01,
    waterFrequency: 0.35,
    description: '策略型：高频喝水，最大化吞吐',
  },
  {
    id: 'rookie_liu',
    name: '小吃货',
    emoji: '🍼',
    style: AIStyle.NOVICE,
    stomachCapacity: 3,
    chewSpeed: 3,
    willpower: 5,
    chokeRate: 0.1,
    waterFrequency: 0.2,
    description: '新手型：节奏慢，属性均低',
  },
  {
    id: 'legendary_joey',
    name: '传奇乔伊',
    emoji: '👑',
    style: AIStyle.LEGENDARY,
    stomachCapacity: 10,
    chewSpeed: 10,
    willpower: 9,
    chokeRate: 0.03,
    waterFrequency: 0.25,
    description: '传奇型：全方位顶级',
  },
  {
    id: 'dark_horse_zhao',
    name: '黑马赵',
    emoji: '🐎',
    style: AIStyle.DARK_HORSE,
    stomachCapacity: 6,
    chewSpeed: 8,
    willpower: 6,
    chokeRate: 0.1,
    waterFrequency: 0.15,
    description: '黑马型：爆发型，前快后慢',
  },
]

export type GameRank = 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond'

export function getRank(count: number): GameRank {
  if (count >= 40) return 'diamond'
  if (count >= 30) return 'platinum'
  if (count >= 20) return 'gold'
  if (count >= 10) return 'silver'
  return 'bronze'
}

export function getRankLabel(rank: GameRank): string {
  const labels: Record<GameRank, string> = {
    bronze: '青铜食客',
    silver: '白银食客',
    gold: '黄金食客',
    platinum: '铂金食客',
    diamond: '钻石大胃王',
  }
  return labels[rank]
}

export function getRankEmoji(rank: GameRank): string {
  const emojis: Record<GameRank, string> = {
    bronze: '🥉',
    silver: '🥈',
    gold: '🥇',
    platinum: '💎',
    diamond: '👑',
  }
  return emojis[rank]
}

export function getRankColor(rank: GameRank): string {
  const colors: Record<GameRank, string> = {
    bronze: '#CD7F32',
    silver: '#C0C0C0',
    gold: '#FFD700',
    platinum: '#E5E4E2',
    diamond: '#B9F2FF',
  }
  return colors[rank]
}

export const PHYSICS_CONFIG = {
  BASE_STOMACH_CAPACITY: 100,
  STOMACH_PER_LEVEL: 10,
  MAX_ATTRIBUTE_LEVEL: 10,
  EXP_PER_LEVEL: 10,
  CHEW_SPEED_BASE_INTERVAL: 200,
  CHEW_MIN_INTERVAL: 80,
  SWALLOW_SPEED_FACTOR: 0.05,
  DIGEST_RATE_BASE: 0.5,
  DIGEST_RATE_BONUS_PER_LEVEL: 0.1,
  CHOKE_CHANCE_BASE: 0,
  CHOKE_CHANCE_PER_WILLPOWER_LACK: 0.02,
  CHEW_EFFICIENCY_BONUS_PER_LEVEL: 0.1,
} as const

export enum GameMode {
  QUICK = 'quick',
  TRAINING = 'training',
  TOURNAMENT = 'tournament',
  ONLINE = 'online',
}

export type TrainingType = 'stomach' | 'chew' | 'willpower'

export interface TournamentState {
  round: number
  bracket: (AIOpponent | 'player' | null)[][]
  currentMatch: number
  playerWon: boolean
}
