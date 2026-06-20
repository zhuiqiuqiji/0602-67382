<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useTournament } from '@/composables/useTournament'
import { useGame } from '@/composables/useGame'
import { GameMode, FoodType, GamePhase } from '@/lib/gameTypes'

const router = useRouter()
const tournament = useTournament()
const game = useGame()

onMounted(() => {
  if (!tournament.isStarted()) {
    router.push('/')
  }
})

const rounds = computed(() => tournament.state.bracket)
const currentOpponent = computed(() => tournament.getCurrentOpponent())

function startMatch() {
  if (!currentOpponent.value) return
  game.startGame({
    foodType: FoodType.HOTDOG,
    mode: GameMode.TOURNAMENT,
    duration: 300,
    opponents: [currentOpponent.value],
  })
  router.push('/game')
}

function backToLobby() {
  tournament.reset()
  router.push('/')
}

function getName(entry: typeof tournament.state.bracket[0][0]): string {
  if (!entry) return '—'
  if (entry === 'player') return '你 🧑‍🍳'
  return entry.emoji + ' ' + entry.name
}

function isPlayer(entry: typeof tournament.state.bracket[0][0]): boolean {
  return entry === 'player'
}
</script>

<template>
  <div class="relative min-h-screen overflow-hidden"
       style="background: linear-gradient(180deg, #1a0f0a 0%, #2a1a10 50%, #1a0f0a 100%);">

    <div class="relative z-10 max-w-4xl mx-auto px-4 py-6">

      <div class="text-center mb-6">
        <h1 class="font-bungee text-3xl md:text-4xl mb-1" style="color: #FFD166;">🏆 锦标赛</h1>
        <p class="opacity-70 text-sm" style="color: #FFD166;">
          {{ tournament.getRoundName() }} · 8人单败淘汰赛
        </p>
      </div>

      <div class="rounded-2xl p-5 mb-5"
           style="background: rgba(61,43,31,0.7); border: 2px solid rgba(255,209,102,0.2);">
        <h2 class="font-bungee text-xl mb-3 text-center" style="color: #FF6B35;">对阵图</h2>

        <div class="grid grid-cols-4 gap-2 md:gap-4">

          <div class="space-y-2">
            <div class="text-xs font-bungee text-center opacity-60 mb-2" style="color: #FFD166;">1/4决赛</div>
            <div v-for="(match, idx) in rounds[0]" :key="idx"
                 class="rounded-lg p-2 text-center text-xs md:text-sm font-bungee"
                 :style="{
                   background: isPlayer(rounds[0][idx]) ? 'rgba(74,222,128,0.15)' : 'rgba(26,15,10,0.7)',
                   border: `1px solid ${isPlayer(rounds[0][idx]) ? '#4ade8050' : 'rgba(255,209,102,0.2)'}`,
                   minHeight: '60px',
                   display: 'flex',
                   alignItems: 'center',
                   justifyContent: 'center'
                 }">
              {{ getName(rounds[0][idx]) }}
            </div>
          </div>

          <div class="space-y-2">
            <div class="text-xs font-bungee text-center opacity-60 mb-2" style="color: #FFD166;">半决赛</div>
            <div class="h-4"></div>
            <div v-for="(match, idx) in rounds[1]" :key="idx"
                 class="rounded-lg p-2 text-center text-xs md:text-sm font-bungee mt-4 mb-4"
                 :style="{
                   background: isPlayer(rounds[1][idx]) ? 'rgba(74,222,128,0.15)' : 'rgba(26,15,10,0.7)',
                   border: `1px solid ${isPlayer(rounds[1][idx]) ? '#4ade8050' : 'rgba(255,209,102,0.2)'}`,
                   minHeight: '60px',
                   display: 'flex',
                   alignItems: 'center',
                   justifyContent: 'center'
                 }">
              {{ getName(rounds[1][idx]) }}
            </div>
          </div>

          <div class="space-y-2">
            <div class="text-xs font-bungee text-center opacity-60 mb-2" style="color: #FFD166;">决赛</div>
            <div class="h-12"></div>
            <div v-for="(match, idx) in rounds[2]" :key="idx"
                 class="rounded-lg p-2 text-center text-xs md:text-sm font-bungee mt-8 mb-8"
                 :style="{
                   background: isPlayer(rounds[2][idx]) ? 'rgba(74,222,128,0.15)' : 'rgba(26,15,10,0.7)',
                   border: `1px solid ${isPlayer(rounds[2][idx]) ? '#4ade8050' : 'rgba(255,209,102,0.2)'}`,
                   minHeight: '60px',
                   display: 'flex',
                   alignItems: 'center',
                   justifyContent: 'center'
                 }">
              {{ getName(rounds[2][idx]) }}
            </div>
          </div>

          <div class="space-y-2">
            <div class="text-xs font-bungee text-center opacity-60 mb-2" style="color: #FFD166;">🏆冠军</div>
            <div class="h-20"></div>
            <div class="rounded-lg p-3 text-center text-sm md:text-lg font-bungee mt-8"
                 :style="{
                   background: 'linear-gradient(135deg, #FFD16630, #FF6B3530)',
                   border: '2px solid #FFD166',
                   minHeight: '70px',
                   display: 'flex',
                   alignItems: 'center',
                   justifyContent: 'center',
                   color: '#FFD166'
                 }">
              {{ getName(rounds[3]?.[0]) || 'TBD' }}
            </div>
          </div>

        </div>
      </div>

      <div v-if="tournament.isFinished()"
           class="text-center rounded-2xl p-8 mb-5"
           style="background: linear-gradient(135deg, #FFD16630, #FF6B3530); border: 3px solid #FFD166;">
        <div class="text-7xl mb-3">🏆</div>
        <h3 class="font-bungee text-3xl mb-2" style="color: #FFD166;">
          {{ tournament.isChampion() ? '你是冠军!' : '锦标赛结束' }}
        </h3>
        <p v-if="tournament.isChampion()" class="text-lg" style="color: #FF6B35;">
          恭喜你赢得了热狗大胃王锦标赛！
        </p>
        <p v-else class="text-lg opacity-80" style="color: #FFD166;">
          再接再厉，下次夺冠！
        </p>
      </div>

      <div v-else-if="currentOpponent"
           class="text-center rounded-2xl p-6 mb-5"
           style="background: rgba(61,43,31,0.7); border: 2px solid rgba(255,107,53,0.4);">
        <h3 class="font-bungee text-xl mb-3" style="color: #FF6B35;">下一场对手</h3>
        <div class="flex items-center justify-center gap-6 mb-4">
          <div class="text-center">
            <div class="text-5xl mb-1">🧑‍🍳</div>
            <div class="font-bungee" style="color: #4ade80;">你</div>
          </div>
          <div class="font-bungee text-3xl" style="color: #FFD166;">VS</div>
          <div class="text-center">
            <div class="text-5xl mb-1">{{ currentOpponent.emoji }}</div>
            <div class="font-bungee" style="color: #FF6B35;">{{ currentOpponent.name }}</div>
            <div class="text-xs opacity-70 mt-1" style="color: #FFD166;">{{ currentOpponent.description }}</div>
          </div>
        </div>
        <button @click="startMatch"
                class="font-bungee text-lg md:text-xl px-10 py-4 rounded-xl transition-all hover:scale-105 active:scale-95 animate-pulse-glow"
                style="background: linear-gradient(180deg,#FF6B35,#E55A2B);
                       color: #1a0f0a;
                       border: 3px solid #FFD166;
                       box-shadow: 0 6px 0 #8B3A1A;">
          ⚔️ 开始比赛 (5分钟)
        </button>
      </div>

      <div class="flex gap-3 justify-center flex-wrap">
        <button v-if="game.state.phase === GamePhase.ENDED && !tournament.isFinished()"
                @click="() => tournament.advanceRound(game.state.score > (game.state.opponents[0]?.score ?? 0))"
                class="font-bungee text-lg px-8 py-3 rounded-xl transition-all hover:scale-105 active:scale-95"
                style="background: linear-gradient(180deg,#4ade80,#22c55e);
                       color: #1a0f0a;
                       border: 2px solid #166534;
                       box-shadow: 0 4px 0 #14532d;">
          ✅ 确认比赛结果
        </button>

        <button @click="backToLobby"
                class="font-bungee text-lg px-8 py-3 rounded-xl transition-all hover:scale-105 active:scale-95"
                style="background: rgba(61,43,31,0.8); color: #FFD166; border: 2px solid rgba(255,209,102,0.3);">
          🏠 返回大厅
        </button>
      </div>

    </div>
  </div>
</template>
