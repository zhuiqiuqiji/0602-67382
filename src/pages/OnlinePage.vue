<script setup lang="ts">
import { onMounted, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useGame } from '@/composables/useGame'
import { usePlayer } from '@/composables/usePlayer'
import { MouthState, GamePhase, GameMode } from '@/lib/gameTypes'

const router = useRouter()
const game = useGame()
const player = usePlayer()

onMounted(() => {
  if (game.state.mode !== GameMode.ONLINE || game.state.opponents.length < 3) {
    router.push('/')
    return
  }
})

watch(
  () => game.state.phase,
  (p) => {
    if (p === GamePhase.ENDED) {
      setTimeout(() => router.push('/result'), 1500)
    }
  },
)

const s = game.state
const food = computed(() => game.getFood())

const allRanked = computed(() => {
  const list = [
    { id: 'player', name: '你', emoji: '🧑‍🍳', score: s.score, isPlayer: true, isChoking: s.isChoking },
    ...s.opponents.map((o) => ({
      id: o.opponent.id,
      name: o.opponent.name,
      emoji: o.opponent.emoji,
      score: o.score,
      isPlayer: false,
      isChoking: o.isChoking,
    })),
  ]
  return list.sort((a, b) => b.score - a.score)
})

function handleBite() { game.biteHotDog() }
function handleChew() { game.chew() }
function handleSwallow() { game.trySwallow() }
function handleDrink() { game.drinkWater() }

const stomachPct = computed(() => game.getStomachRatio() * 100)
</script>

<template>
  <div class="relative min-h-screen overflow-hidden select-none"
       style="background: linear-gradient(180deg, #0a0a1a 0%, #151525 50%, #1a1a2e 100%);">

    <div v-if="s.chokeAnim"
         class="fixed inset-0 z-50 pointer-events-none animate-choke-flash"
         style="background: rgba(255,0,0,0.3);"></div>

    <header class="relative z-10 px-3 py-2 md:px-4 md:py-3"
            style="background: rgba(10,10,26,0.9); border-bottom: 2px solid rgba(100,180,255,0.3);">
      <div class="flex items-center justify-between max-w-5xl mx-auto">
        <div class="flex items-center gap-2">
          <span class="text-xl">🌐</span>
          <div>
            <div class="font-bungee text-sm md:text-base" style="color: #64B4FF;">在线对战</div>
            <div class="text-xs opacity-70" style="color: #FFD166;">4人实时同步</div>
          </div>
        </div>
        <div class="font-bungee text-2xl md:text-3xl transition-colors"
             :style="{ color: game.isTimeLow() ? '#ff4444' : '#64B4FF' }">
          {{ game.getTimeDisplay() }}
        </div>
        <button @click="router.push('/')"
                class="font-bungee text-xs px-3 py-1.5 rounded-lg"
                style="background: rgba(61,43,31,0.6); color: #FFD166; border: 1px solid rgba(255,209,102,0.2);">
          退出
        </button>
      </div>
    </header>

    <div class="relative z-10 max-w-5xl mx-auto px-3 py-3 md:px-4 md:py-4 space-y-3">

      <div class="rounded-2xl p-3 md:p-4"
           style="background: rgba(26,26,46,0.8); border: 2px solid rgba(100,180,255,0.3);">
        <div class="text-xs font-bungee opacity-70 mb-2 text-center" style="color: #64B4FF;">🏆 实时排行榜</div>
        <div class="space-y-2">
          <div v-for="(p, idx) in allRanked" :key="p.id"
               class="flex items-center gap-2 md:gap-3 px-2 py-1.5 rounded-lg transition-all"
               :style="{
                 background: p.isPlayer ? 'rgba(100,180,255,0.15)' : 'rgba(26,26,46,0.6)',
                 border: `1px solid ${p.isPlayer ? '#64B4FF80' : 'rgba(255,209,102,0.1)'}`,
                 outline: p.isPlayer ? '2px solid rgba(100,180,255,0.4)' : 'none'
               }">
            <div class="w-6 md:w-8 text-center font-bungee text-lg"
                 :style="{ color: idx === 0 ? '#FFD166' : idx === 1 ? '#C0C0C0' : idx === 2 ? '#CD7F32' : '#888' }">
              {{ idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}` }}
            </div>
            <span class="text-2xl md:text-3xl" :class="{ 'animate-shake': p.isChoking }">{{ p.emoji }}</span>
            <div class="flex-1 min-w-0">
              <div class="font-bungee text-sm md:text-base truncate" style="color: #FFD166;">
                {{ p.name }}
                <span v-if="p.isPlayer" class="text-xs" style="color: #64B4FF;">（你）</span>
                <span v-if="p.isChoking" class="text-xs ml-1" style="color: #ef4444;">😵</span>
              </div>
              <div class="h-2 md:h-2.5 rounded-full overflow-hidden mt-1" style="background: rgba(10,10,26,0.8);">
                <div class="h-full rounded-full transition-all duration-300"
                     :style="{
                       width: Math.min(100, (p.score / Math.max(1, allRanked[0].score)) * 100) + '%',
                       background: p.isPlayer
                         ? 'linear-gradient(90deg, #64B4FF, #3B82F6)'
                         : 'linear-gradient(90deg, #FF6B35, #FFD166)'
                     }">
                </div>
              </div>
            </div>
            <div class="font-bungee text-base md:text-xl text-right min-w-[60px]"
                 :style="{ color: p.isPlayer ? '#64B4FF' : '#FFD166' }">
              {{ Number(p.score).toFixed(1) }}
            </div>
          </div>
        </div>
      </div>

      <div class="rounded-xl p-3"
           style="background: rgba(26,26,46,0.8); border: 1px solid rgba(255,209,102,0.2);">
        <div class="flex items-center gap-2">
          <span>🫃</span>
          <div class="flex-1 h-2.5 rounded-full overflow-hidden" style="background: rgba(10,10,26,0.8); border: 1px solid rgba(255,209,102,0.2);">
            <div class="h-full rounded-full transition-all duration-300"
                 :style="{
                   width: stomachPct + '%',
                   background: stomachPct >= 90 ? 'linear-gradient(90deg, #ef4444aa, #ef4444)'
                              : stomachPct >= 70 ? 'linear-gradient(90deg, #f59e0baa, #f59e0b)'
                              : 'linear-gradient(90deg, #22c55eaa, #22c55e)'
                 }">
            </div>
          </div>
          <span class="text-xs font-bungee min-w-[60px] text-right" style="color: #FFD166;">
            {{ Math.round(s.stomachLevel) }}/{{ game.getStomachCapacity() }}
          </span>
        </div>
      </div>

      <div class="rounded-xl p-3"
           style="background: rgba(26,26,46,0.8); border: 1px solid rgba(100,180,255,0.2);">
        <div class="flex items-center gap-3 justify-center flex-wrap">
          <span class="text-2xl md:text-3xl"
                :class="{ 'animate-chomp': s.chompAnim, 'animate-swallow': s.swallowAnim }">
            <template v-if="s.isChoking">😵</template>
            <template v-else-if="s.mouthState === MouthState.EMPTY">😐</template>
            <template v-else-if="s.mouthState === MouthState.READY_TO_SWALLOW">😋</template>
            <template v-else>😮</template>
          </span>

          <div v-if="s.mouthState !== MouthState.EMPTY"
               class="w-24 md:w-32 h-2.5 rounded-full overflow-hidden"
               style="background: rgba(10,10,26,0.8);">
            <div class="h-full rounded-full transition-all"
                 :style="{
                   width: game.getChewProgress() * 100 + '%',
                   background: game.isReadyToSwallow()
                     ? 'linear-gradient(90deg, #4ade80, #22c55e)'
                     : 'linear-gradient(90deg, #FF6B35, #FFD166)'
                 }">
            </div>
          </div>

          <div class="text-xs" style="color: #FFD166;">
            {{ food.emoji }} {{ s.currentBites }}/{{ food.bitesPerItem }}
          </div>
          <div v-if="s.swallowCooldownMs > 0" class="text-xs" style="color: #ff8888;">
            ⏳ {{ game.getSwallowCooldownDisplay() }}
          </div>
          <div class="text-xs" style="color: #64B4FF;">
            💧 {{ s.waterLevel }}/{{ food.waterMax }}
          </div>
        </div>
      </div>

      <div class="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-3">
        <button @click="handleBite"
                class="font-bungee text-sm md:text-base py-3 md:py-4 rounded-xl transition-all active:scale-90"
                :class="game.canBite() ? 'hover:scale-[1.03]' : 'opacity-40'"
                :style="{
                  background: game.canBite() ? 'linear-gradient(180deg,#FF6B35,#E55A2B)' : '#444',
                  color: '#1a0f0a',
                  border: '2px solid ' + (game.canBite() ? '#FFD166' : '#555'),
                  boxShadow: game.canBite() ? '0 4px 0 #8B3A1A' : '0 4px 0 #333'
                }">
          {{ food.emoji }} 咬
        </button>
        <button @click="handleChew"
                class="font-bungee text-sm md:text-base py-3 md:py-4 rounded-xl transition-all active:scale-90"
                :class="game.canChew() ? 'hover:scale-[1.03]' : 'opacity-40'"
                :style="{
                  background: game.canChew() ? 'linear-gradient(180deg,#FFD166,#E5B84D)' : '#444',
                  color: '#1a0f0a',
                  border: '2px solid ' + (game.canChew() ? '#FF6B35' : '#555'),
                  boxShadow: game.canChew() ? '0 4px 0 #8B7A1A' : '0 4px 0 #333'
                }">
          😮‍💨 嚼
        </button>
        <button @click="handleSwallow"
                class="font-bungee text-sm md:text-base py-3 md:py-4 rounded-xl transition-all active:scale-90"
                :class="game.canSwallow() ? 'hover:scale-[1.03]' : 'opacity-40'"
                :style="{
                  background: game.canSwallow() ? 'linear-gradient(180deg,#4ade80,#22c55e)' : '#444',
                  color: '#1a0f0a',
                  border: '2px solid ' + (game.canSwallow() ? '#166534' : '#555'),
                  boxShadow: game.canSwallow() ? '0 4px 0 #14532d' : '0 4px 0 #333'
                }">
          gulp 吞
        </button>
        <button @click="handleDrink"
                class="font-bungee text-sm md:text-base py-3 md:py-4 rounded-xl transition-all active:scale-90"
                :class="game.canDrink() ? 'hover:scale-[1.03]' : 'opacity-40'"
                :style="{
                  background: game.canDrink() ? 'linear-gradient(180deg,#64B4FF,#4A9AE5)' : '#444',
                  color: '#1a0f0a',
                  border: '2px solid ' + (game.canDrink() ? '#3B82F6' : '#555'),
                  boxShadow: game.canDrink() ? '0 4px 0 #1E40AF' : '0 4px 0 #333'
                }">
          💧 喝
        </button>
      </div>

    </div>

    <div v-if="s.phase === GamePhase.ENDED"
         class="fixed inset-0 z-50 flex items-center justify-center"
         style="background: rgba(10,10,26,0.95);">
      <div class="text-center px-4">
        <div class="text-6xl mb-3">{{ allRanked[0].isPlayer ? '🏆' : '😢' }}</div>
        <h2 class="font-bungee text-3xl mb-2" style="color: #FFD166;">比赛结束!</h2>
        <p class="text-xl mb-2" style="color: #64B4FF;">
          排名: <strong class="font-bungee text-3xl">
            #{{ allRanked.findIndex(p => p.isPlayer) + 1 }}
          </strong>
        </p>
        <p class="text-lg opacity-80" style="color: #FFD166;">
          成绩: {{ Number(s.score).toFixed(1) }} 分
        </p>
        <div class="text-sm opacity-60 mt-4" style="color: #FFD166;">跳转结算...</div>
      </div>
    </div>

  </div>
</template>
