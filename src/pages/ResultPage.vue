<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useGame } from '@/composables/useGame'
import { usePlayer } from '@/composables/usePlayer'
import { useTournament } from '@/composables/useTournament'
import {
  getRankLabel, getRankEmoji, getRankColor, GameMode, PHYSICS_CONFIG,
  type TrainingType,
} from '@/lib/gameTypes'

const router = useRouter()
const game = useGame()
const player = usePlayer()
const tournament = useTournament()

const s = game.state
const food = computed(() => game.getFood())

const rank = computed(() => game.getRank())
const rankLabel = computed(() => getRankLabel(rank.value))
const rankEmoji = computed(() => getRankEmoji(rank.value))
const rankColor = computed(() => getRankColor(rank.value))

const isOnline = computed(() => s.mode === GameMode.ONLINE)
const isTournament = computed(() => s.mode === GameMode.TOURNAMENT)
const isQuick = computed(() => s.mode === GameMode.QUICK)

const rankedList = computed(() => {
  if (s.opponents.length === 0) {
    return [{ isPlayer: true, name: '你', emoji: '🧑‍🍳', score: s.score }]
  }
  const list = [
    { isPlayer: true, name: '你', emoji: '🧑‍🍳', score: s.score },
    ...s.opponents.map((o) => ({
      isPlayer: false,
      name: o.opponent.name,
      emoji: o.opponent.emoji,
      score: o.score,
    })),
  ]
  return list.sort((a, b) => b.score - a.score)
})

const playerRank = computed(() => rankedList.value.findIndex((p) => p.isPlayer) + 1)
const playerWon = computed(() => playerRank.value === 1)

const expGains = computed(() => {
  const gains: Record<TrainingType, number> = { stomach: 0, chew: 0, willpower: 0 }
  if (s.itemsEaten > 0) {
    gains.stomach = Math.min(PHYSICS_CONFIG.EXP_PER_LEVEL, Math.floor(s.itemsEaten / 3) + 1)
    gains.chew = Math.min(PHYSICS_CONFIG.EXP_PER_LEVEL, Math.floor(s.itemsEaten / 2) + 1)
    gains.willpower = Math.min(PHYSICS_CONFIG.EXP_PER_LEVEL, Math.max(0, Math.floor(s.itemsEaten / 5)))
    if (playerWon.value && s.opponents.length > 0) {
      gains.stomach = Math.min(PHYSICS_CONFIG.EXP_PER_LEVEL, gains.stomach + 3)
      gains.chew = Math.min(PHYSICS_CONFIG.EXP_PER_LEVEL, gains.chew + 3)
      gains.willpower = Math.min(PHYSICS_CONFIG.EXP_PER_LEVEL, gains.willpower + 2)
    }
  }
  return gains
})

onMounted(() => {
  if (s.itemsEaten > 0) {
    ;(['stomach', 'chew', 'willpower'] as TrainingType[]).forEach((t) => {
      if (expGains.value[t] > 0) player.addExp(t, expGains.value[t])
    })
  }
})

function playAgain() {
  if (isTournament.value && tournament.isStarted() && !tournament.isFinished()) {
    tournament.advanceRound(playerWon.value)
    game.resetGame()
    router.push('/tournament')
    return
  }
  game.resetGame()
  router.push('/')
}

function goTraining() {
  game.resetGame()
  router.push('/training')
}

function getModeLabel() {
  if (isQuick.value) return '⚡ 快速比赛'
  if (isTournament.value) return '🏆 锦标赛'
  if (isOnline.value) return '🌐 在线对战'
  return '🎮 比赛'
}
</script>

<template>
  <div class="relative min-h-screen overflow-hidden"
       style="background: linear-gradient(135deg, #1a0f0a 0%, #3D2B1F 50%, #1a0f0a 100%);">

    <div class="absolute inset-0 pointer-events-none"
         style="background: radial-gradient(ellipse at 50% 30%, rgba(255,209,102,0.12) 0%, transparent 60%);">
    </div>

    <div class="absolute inset-0 overflow-hidden pointer-events-none">
      <div v-for="i in 12" :key="i"
           class="absolute text-4xl opacity-5"
           :style="{
             left: `${(i - 1) * 9}%`,
             top: `${5 + (i % 4) * 22}%`,
             transform: `rotate(${i * 30}deg)`
           }">
        {{ food.emoji }}
      </div>
    </div>

    <div class="relative z-10 max-w-lg mx-auto px-4 py-8 text-center">

      <div class="text-xs font-bungee opacity-70 mb-4" style="color: #FFD166;">
        {{ getModeLabel() }}
      </div>

      <div class="text-7xl mb-2">{{ playerWon ? '🏆' : rankEmoji }}</div>

      <h1 class="font-bungee text-3xl md:text-5xl mb-2"
          :style="{ color: playerWon ? '#FFD166' : rankColor }">
        {{ playerWon && s.opponents.length > 0 ? '胜利!' : rankLabel }}
      </h1>

      <div v-if="s.opponents.length > 0" class="font-bungee text-2xl mb-4" style="color: #FF6B35;">
        最终排名: #{{ playerRank }}
      </div>

      <div class="relative inline-block mb-6">
        <div class="font-bungee text-6xl md:text-7xl"
             style="color: #FFD166; text-shadow: 3px 3px 0 #3D2B1F;">
          {{ s.itemsEaten }}
        </div>
        <div class="font-bungee text-xl" style="color: #FF6B35;">
          份 {{ food.name }} {{ food.emoji }}
        </div>
      </div>

      <div v-if="s.opponents.length > 0"
           class="rounded-2xl p-4 mb-5"
           style="background: rgba(61,43,31,0.7); border: 2px solid rgba(255,209,102,0.2);">
        <div class="text-xs font-bungee opacity-70 mb-3" style="color: #FFD166;">最终排名</div>
        <div class="space-y-2">
          <div v-for="(p, idx) in rankedList" :key="idx"
               class="flex items-center gap-3 px-3 py-2 rounded-lg text-left"
               :style="{
                 background: p.isPlayer ? 'rgba(100,180,255,0.15)' : 'rgba(26,15,10,0.5)',
                 border: `1px solid ${p.isPlayer ? '#64B4FF50' : 'rgba(255,209,102,0.1)'}`
               }">
            <span class="font-bungee text-sm w-6"
                  :style="{ color: idx === 0 ? '#FFD166' : idx === 1 ? '#C0C0C0' : idx === 2 ? '#CD7F32' : '#888' }">
              {{ idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}` }}
            </span>
            <span class="text-xl">{{ p.emoji }}</span>
            <span class="flex-1 font-bungee text-sm" style="color: #FFD166;">
              {{ p.name }}
              <span v-if="p.isPlayer" class="text-xs" style="color: #64B4FF;">(你)</span>
            </span>
            <span class="font-bungee text-lg" style="color: #FF6B35;">
              {{ Number(p.score).toFixed(1) }}
            </span>
          </div>
        </div>
      </div>

      <div class="max-w-sm mx-auto rounded-2xl p-5 mb-6"
           style="background: rgba(61,43,31,0.7); border: 2px solid rgba(255,209,102,0.2);">

        <div class="grid grid-cols-3 gap-2 text-center mb-4">
          <div>
            <div class="text-xs opacity-60 mb-1" style="color: #FFD166;">评级</div>
            <div class="font-bungee text-lg" :style="{ color: rankColor }">{{ rankEmoji }} {{ rankLabel }}</div>
          </div>
          <div>
            <div class="text-xs opacity-60 mb-1" style="color: #FFD166;">得分</div>
            <div class="font-bungee text-lg" style="color: #FF6B35;">{{ Number(s.score).toFixed(1) }}</div>
          </div>
          <div>
            <div class="text-xs opacity-60 mb-1" style="color: #FFD166;">最高连击</div>
            <div class="font-bungee text-lg" style="color: #FF6B35;">🔥 {{ s.maxCombo }}</div>
          </div>
        </div>

        <div class="pt-4 border-t border-yellow-500/20">
          <div class="text-xs font-bungee opacity-70 mb-3" style="color: #FFD166;">✨ 属性经验增长</div>
          <div class="space-y-2 text-left">
            <div class="flex items-center gap-2">
              <span class="w-6 text-center">🫃</span>
              <span class="text-xs w-16" style="color: #FFD166;">Lv.{{ player.getLevel('stomach') }}</span>
              <div class="flex-1 h-2 rounded-full overflow-hidden" style="background: rgba(26,15,10,0.7);">
                <div class="h-full rounded-full transition-all duration-500"
                     :style="{ width: player.getExpProgress('stomach') * 100 + '%', background: 'linear-gradient(90deg,#FF6B35,#FFD166)' }">
                </div>
              </div>
              <span class="text-xs font-bungee w-10 text-right" style="color: #22c55e;">+{{ expGains.stomach }}</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="w-6 text-center">😮‍💨</span>
              <span class="text-xs w-16" style="color: #FFD166;">Lv.{{ player.getLevel('chew') }}</span>
              <div class="flex-1 h-2 rounded-full overflow-hidden" style="background: rgba(26,15,10,0.7);">
                <div class="h-full rounded-full transition-all duration-500"
                     :style="{ width: player.getExpProgress('chew') * 100 + '%', background: 'linear-gradient(90deg,#FFD166,#22c55e)' }">
                </div>
              </div>
              <span class="text-xs font-bungee w-10 text-right" style="color: #22c55e;">+{{ expGains.chew }}</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="w-6 text-center">🔥</span>
              <span class="text-xs w-16" style="color: #FFD166;">Lv.{{ player.getLevel('willpower') }}</span>
              <div class="flex-1 h-2 rounded-full overflow-hidden" style="background: rgba(26,15,10,0.7);">
                <div class="h-full rounded-full transition-all duration-500"
                     :style="{ width: player.getExpProgress('willpower') * 100 + '%', background: 'linear-gradient(90deg,#EF4444,#FFD166)' }">
                </div>
              </div>
              <span class="text-xs font-bungee w-10 text-right" style="color: #22c55e;">+{{ expGains.willpower }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="flex flex-col items-center gap-3">
        <button @click="playAgain"
                class="font-bungee text-lg md:text-xl px-10 py-3 rounded-xl transition-all hover:scale-105 active:scale-95 animate-pulse-glow"
                style="background: linear-gradient(180deg, #FF6B35 0%, #E55A2B 100%);
                       color: #1a0f0a;
                       border: 3px solid #FFD166;
                       box-shadow: 0 6px 0 #8B3A1A, 0 8px 20px rgba(0,0,0,0.4);">
          {{ isTournament && !tournament.isFinished() ? '⏩ 继续锦标赛' : '🔄 再来一局' }}
        </button>

        <div class="flex gap-3 justify-center flex-wrap">
          <button @click="goTraining"
                  class="font-bungee text-sm px-5 py-2 rounded-xl transition-all hover:scale-105 active:scale-95"
                  style="background: rgba(61,43,31,0.8); color: #FFD166; border: 2px solid rgba(255,209,102,0.3);">
            💪 训练
          </button>
          <button @click="router.push('/')"
                  class="font-bungee text-sm px-5 py-2 rounded-xl transition-all hover:scale-105 active:scale-95"
                  style="background: rgba(61,43,31,0.8); color: #FFD166; border: 2px solid rgba(255,209,102,0.3);">
            🏠 主大厅
          </button>
        </div>
      </div>

    </div>
  </div>
</template>
