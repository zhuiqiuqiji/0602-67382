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

export const GAME_CONFIG = {
  GAME_DURATION: 600,
  BITES_PER_HOTDOG: 3,
  CHEW_PER_BITE: 4,
  SWALLOW_COOLDOWN: 1500,
  WATER_DRINK_TIME: 2000,
  WATER_SWALLOW_BOOST: 800,
  CHOKING_DURATION: 3000,
  MIN_CHEW_TO_SWALLOW: 2,
  WATER_MAX: 5,
  WATER_REFILL_AMOUNT: 1,
} as const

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
