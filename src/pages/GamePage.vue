<script setup lang="ts">
import { onMounted, computed, watch } from 'vue'
import { useGame } from '@/composables/useGame'
import { useRouter } from 'vue-router'
import { usePlayer } from '@/composables/usePlayer'
import { MouthState, GamePhase } from '@/lib/gameTypes'

const router = useRouter()
const game = useGame()
const player = usePlayer()

onMounted(() => {
  if (game.state.phase !== GamePhase.PLAYING && game.state.phase !== GamePhase.ENDED) {
    game.startGame()
  }
})

watch(
  () => game.state.phase,
  (p) => {
    if (p === GamePhase.ENDED) {
      setTimeout(() => goToResult(), 1500)
    }
  },
)

function handleHotDogClick() {
  if (game.canBite()) {
    game.biteHotDog()
  } else if (game.canChew()) {
    game.chew()
  } else if (game.canSwallow()) {
    game.trySwallow()
  }
}

function handleChewClick() {
  game.chew()
}

function handleSwallowClick() {
  game.trySwallow()
}

function handleDrinkClick() {
  game.drinkWater()
}

function handleBiteClick() {
  game.biteHotDog()
}

function goToResult() {
  router.push('/result')
}

const s = game.state
const food = computed(() => game.getFood())

const stomachPct = computed(() => game.getStomachRatio() * 100)
const stomachColor = computed(() => {
  const pct = stomachPct.value
  if (pct >= 90) return '#ef4444'
  if (pct >= 70) return '#f59e0b'
  return '#22c55e'
})

const playerRank = computed(() => {
  if (s.opponents.length === 0) return 1
  const all = [{ score: s.score }, ...s.opponents.map((o) => ({ score: o.score }))].sort(
    (a, b) => b.score - a.score,
  )
  return all.findIndex((x) => Math.abs(x.score - s.score) < 0.01) + 1
})
</script>

<template>
  <div class="relative flex flex-col min-h-screen select-none"
       style="background: linear-gradient(180deg, #1a0f0a 0%, #2a1a10 50%, #3D2B1F 100%);">

    <div v-if="s.chokeAnim"
         class="fixed inset-0 z-50 pointer-events-none animate-choke-flash"
         style="background: rgba(255,0,0,0.3);">
    </div>

    <div v-if="s.isChoking"
         class="fixed inset-0 z-40 pointer-events-none flex items-center justify-center">
      <div class="text-6xl animate-shake font-bungee"
           style="color: #ff4444; text-shadow: 0 0 20px rgba(255,0,0,0.5);">
        😵 噎住了！
      </div>
    </div>

    <header class="relative z-10 flex items-center justify-between px-3 py-2 md:px-4 md:py-3"
            style="background: rgba(26,15,10,0.85); border-bottom: 2px solid rgba(255,209,102,0.2);">
      <div class="flex items-center gap-2 md:gap-3">
        <span class="text-2xl md:text-3xl">{{ food.emoji }}</span>
        <div>
          <div class="font-bungee text-lg md:text-2xl" style="color: #FFD166;">
            {{ Number(s.score).toFixed(1) }}
          </div>
          <div class="text-xs opacity-70" style="color: #FFD166;">
            {{ s.itemsEaten }}份
          </div>
        </div>
      </div>

      <div class="font-bungee text-2xl md:text-4xl transition-colors duration-300"
           :style="{ color: game.isTimeLow() ? '#ff4444' : '#FF6B35' }">
        {{ game.getTimeDisplay() }}
      </div>

      <div class="flex items-center gap-2">
        <div v-if="s.opponents.length > 0" class="text-right">
          <div class="font-bungee text-xl" style="color: #F59E0B;">
            #{{ playerRank }}
          </div>
          <div class="text-xs opacity-70" style="color: #FFD166;">
            排名
          </div>
        </div>
        <div class="flex items-center gap-1" v-else>
          <span class="text-xl md:text-2xl">🔥</span>
          <span class="font-bungee text-lg md:text-xl" style="color: #FF6B35;">{{ s.comboCount }}</span>
        </div>
      </div>
    </header>

    <div class="relative z-10 px-3 md:px-4 py-2"
         style="background: rgba(26,15,10,0.6); border-bottom: 1px solid rgba(255,209,102,0.1);">
      <div class="flex items-center gap-2">
        <span class="text-sm">🫃</span>
        <div class="flex-1 h-3 rounded-full overflow-hidden" style="background: rgba(26,15,10,0.8); border: 1px solid rgba(255,209,102,0.2);">
          <div class="h-full rounded-full transition-all duration-300"
               :style="{ width: stomachPct + '%', background: `linear-gradient(90deg, ${stomachColor}88, ${stomachColor})` }">
          </div>
        </div>
        <span class="text-xs font-bungee min-w-[60px] text-right" :style="{ color: stomachColor }">
          {{ Math.round(s.stomachLevel) }}/{{ game.getStomachCapacity() }}
        </span>
      </div>
    </div>

    <div class="flex-1 flex relative overflow-hidden">

      <div v-if="s.opponents.length > 0"
           class="w-20 md:w-32 relative z-10 flex flex-col gap-2 p-2 md:p-3"
           style="background: rgba(26,15,10,0.5); border-right: 1px solid rgba(255,209,102,0.1);">
        <div class="text-xs font-bungee text-center opacity-70 mb-1" style="color: #FFD166;">对手</div>
        <div v-for="op in s.opponents" :key="op.opponent.id"
             class="rounded-lg p-2 text-center"
             :style="{
               background: op.isChoking ? 'rgba(239,68,68,0.3)' : 'rgba(61,43,31,0.6)',
               border: `1px solid ${op.isChoking ? '#ef444480' : 'rgba(255,209,102,0.2)'}`
             }">
          <div class="text-2xl mb-0.5" :class="{ 'animate-shake': op.isChoking }">
            {{ op.opponent.emoji }}
          </div>
          <div class="text-xs font-bungee truncate" style="color: #FFD166;">
            {{ op.opponent.name }}
          </div>
          <div class="font-bungee text-sm mt-0.5" style="color: #FF6B35;">
            {{ Number(op.score).toFixed(1) }}
          </div>
          <div v-if="op.isDrinking" class="text-xs" style="color: #64B4FF;">🥤 喝水中</div>
          <div v-else-if="op.isChoking" class="text-xs" style="color: #ef4444;">😵 噎住</div>
        </div>
      </div>

      <div class="flex-1 relative flex items-end justify-center overflow-hidden">

        <div class="absolute inset-0 pointer-events-none"
             style="background: radial-gradient(ellipse at 50% 80%, rgba(255,107,53,0.08) 0%, transparent 60%);">
        </div>

        <div class="absolute bottom-0 left-0 right-0 h-2/3 pointer-events-none"
             style="background: linear-gradient(0deg, #5C3A1E 0%, #4A2E15 30%, #3D2510 60%, transparent 100%);
                    border-top: 3px solid #6B4423;">
          <div class="absolute inset-0 opacity-20"
               style="background: repeating-linear-gradient(90deg, transparent, transparent 40px, rgba(0,0,0,0.1) 40px, rgba(0,0,0,0.1) 42px);">
          </div>
        </div>

        <div class="relative z-10 w-full max-w-2xl mx-auto px-3 pb-4 md:px-4 md:pb-4">
          <div class="relative flex items-end justify-center gap-5 md:gap-10 mb-4 md:mb-6"
               style="transform: perspective(600px) rotateX(5deg);">

            <div class="flex flex-col items-center gap-2 relative" style="flex: 0 0 auto;">
              <div class="relative cursor-pointer transition-transform duration-100"
                   :class="{
                     'animate-bob': game.canBite(),
                     'animate-chomp': s.chompAnim,
                     'animate-shake': s.chokeAnim,
                     'opacity-50 cursor-not-allowed': !game.canBite() && s.mouthState === MouthState.EMPTY
                   }"
                   @click="handleHotDogClick"
                   style="filter: drop-shadow(0 10px 20px rgba(0,0,0,0.5));">

                <div class="relative">
                  <div class="text-7xl md:text-8xl transition-transform">
                    {{ food.emoji }}
                  </div>

                  <div class="absolute -top-4 -right-4 text-xs font-bungee rounded-full px-2 py-0.5 whitespace-nowrap"
                       style="background: #FF6B35; color: #1a0f0a;">
                    x{{ s.currentBites }}/{{ food.bitesPerItem }}
                  </div>

                  <div v-if="game.isStomachFull()"
                       class="absolute -top-10 left-1/2 -translate-x-1/2 text-xs whitespace-nowrap"
                       style="color: #ef4444;">
                    🫃 胃满了!
                  </div>
                  <div v-else-if="game.canBite()"
                       class="absolute -top-6 left-1/2 -translate-x-1/2 text-xs animate-bob whitespace-nowrap"
                       style="color: #FFD166; animation-duration: 1s;">
                    👆 点击咬一口!
                  </div>
                </div>
              </div>

              <div class="w-32 md:w-40 h-2.5 md:h-3 rounded-full overflow-hidden"
                   style="background: rgba(61,43,31,0.8); border: 1px solid rgba(255,209,102,0.3);">
                <div class="h-full rounded-full transition-all duration-300"
                     :style="{
                       width: `${game.getHotDogProgress() * 100}%`,
                       background: 'linear-gradient(90deg, #FF6B35, #FFD166)'
                     }">
                </div>
              </div>
            </div>

            <div class="flex flex-col items-center gap-2 relative cursor-pointer transition-transform duration-100"
                 :class="{
                   'animate-drink': s.drinkAnim,
                   'opacity-50 cursor-not-allowed': !game.canDrink()
                 }"
                 @click="handleDrinkClick"
                 style="flex: 0 0 auto; filter: drop-shadow(0 10px 20px rgba(0,0,0,0.5));">

              <div class="relative text-6xl md:text-7xl">
                🥤
                <div class="absolute bottom-0 left-0 right-0 overflow-hidden rounded-b-full transition-all duration-300"
                     :style="{
                       height: `${(s.waterLevel / food.waterMax) * 60}%`,
                       background: 'linear-gradient(180deg, rgba(100,180,255,0.4), rgba(60,140,255,0.6))'
                     }">
                </div>
              </div>

              <div class="text-xs font-bungee" style="color: #64B4FF;">
                💧 {{ s.waterLevel }}/{{ food.waterMax }}
              </div>

              <div v-if="s.waterLevel === 0"
                   class="text-xs cursor-pointer underline"
                   style="color: #FFD166;"
                   @click.stop="game.refillWater()">
                🔄 续水
              </div>
            </div>
          </div>

          <div class="relative flex items-center justify-center gap-2 mb-3 md:mb-4 px-3 py-2 md:px-4 md:py-3 rounded-xl"
               style="background: rgba(61,43,31,0.6); border: 1px solid rgba(255,209,102,0.2);">

            <div class="flex items-center gap-2 flex-wrap justify-center">
              <span class="text-2xl md:text-3xl transition-transform"
                    :class="{ 'animate-chomp': s.chompAnim, 'animate-swallow': s.swallowAnim }">
                <template v-if="s.isChoking">😵</template>
                <template v-else-if="s.mouthState === MouthState.EMPTY">😐</template>
                <template v-else-if="s.mouthState === MouthState.DRINKING">🥤</template>
                <template v-else-if="s.mouthState === MouthState.READY_TO_SWALLOW">😋</template>
                <template v-else-if="s.mouthState === MouthState.SWALLOWING">🤤</template>
                <template v-else>😮</template>
              </span>

              <div v-if="s.mouthState !== MouthState.EMPTY && s.mouthState !== MouthState.DRINKING"
                   class="w-20 md:w-24 h-2.5 md:h-3 rounded-full overflow-hidden"
                   style="background: rgba(26,15,10,0.8);">
                <div class="h-full rounded-full transition-all duration-150"
                     :style="{
                       width: `${game.getChewProgress() * 100}%`,
                       background: game.isReadyToSwallow()
                         ? 'linear-gradient(90deg, #4ade80, #22c55e)'
                         : 'linear-gradient(90deg, #FF6B35, #FFD166)'
                     }">
                </div>
              </div>

              <div v-if="s.mouthState !== MouthState.EMPTY && s.mouthState !== MouthState.DRINKING"
                   class="text-xs" style="color: #FFD166;">
                {{ Math.min(Math.ceil(s.chewCount), food.chewPerBite) }}/{{ food.chewPerBite }}
              </div>

              <div v-if="s.swallowCooldownMs > 0"
                   class="text-xs ml-2" style="color: #ff8888;">
                ⏳ {{ game.getSwallowCooldownDisplay() }}
              </div>
            </div>
          </div>

          <div class="flex items-center justify-center gap-2 md:gap-3 mb-3 md:mb-4 flex-wrap">
            <button @click="handleBiteClick"
                    class="font-bungee text-sm md:text-lg px-3 md:px-6 py-2 md:py-3 rounded-xl transition-all duration-100 active:scale-90"
                    :class="game.canBite() ? 'hover:scale-105' : 'opacity-40 cursor-not-allowed'"
                    :style="{
                      background: game.canBite()
                        ? 'linear-gradient(180deg, #FF6B35, #E55A2B)'
                        : 'linear-gradient(180deg, #666, #555)',
                      color: '#1a0f0a',
                      border: '2px solid ' + (game.canBite() ? '#FFD166' : '#444'),
                      boxShadow: game.canBite() ? '0 4px 0 #8B3A1A' : '0 4px 0 #333'
                    }">
              {{ food.emoji }} 咬一口
            </button>

            <button @click="handleChewClick"
                    class="font-bungee text-sm md:text-lg px-3 md:px-6 py-2 md:py-3 rounded-xl transition-all duration-100 active:scale-90"
                    :class="game.canChew() ? 'hover:scale-105' : 'opacity-40 cursor-not-allowed'"
                    :style="{
                      background: game.canChew()
                        ? 'linear-gradient(180deg, #FFD166, #E5B84D)'
                        : 'linear-gradient(180deg, #666, #555)',
                      color: '#1a0f0a',
                      border: '2px solid ' + (game.canChew() ? '#FF6B35' : '#444'),
                      boxShadow: game.canChew() ? '0 4px 0 #8B7A1A' : '0 4px 0 #333'
                    }">
              😮‍💨 咀嚼
            </button>

            <button @click="handleSwallowClick"
                    class="font-bungee text-sm md:text-lg px-3 md:px-6 py-2 md:py-3 rounded-xl transition-all duration-100 active:scale-90"
                    :class="game.canSwallow() ? 'hover:scale-105' : 'opacity-40 cursor-not-allowed'"
                    :style="{
                      background: game.canSwallow()
                        ? 'linear-gradient(180deg, #4ade80, #22c55e)'
                        : 'linear-gradient(180deg, #666, #555)',
                      color: '#1a0f0a',
                      border: '2px solid ' + (game.canSwallow() ? '#166534' : '#444'),
                      boxShadow: game.canSwallow() ? '0 4px 0 #14532d' : '0 4px 0 #333'
                    }">
              gulp 吞咽
            </button>
          </div>

          <div class="flex items-center justify-center">
            <button @click="handleDrinkClick"
                    class="font-bungee text-xs md:text-base px-4 md:px-5 py-1.5 md:py-2 rounded-xl transition-all duration-100 active:scale-90"
                    :class="game.canDrink() ? 'hover:scale-105' : 'opacity-40 cursor-not-allowed'"
                    :style="{
                      background: game.canDrink()
                        ? 'linear-gradient(180deg, #64B4FF, #4A9AE5)'
                        : 'linear-gradient(180deg, #666, #555)',
                      color: '#1a0f0a',
                      border: '2px solid ' + (game.canDrink() ? '#3B82F6' : '#444'),
                      boxShadow: game.canDrink() ? '0 4px 0 #1E40AF' : '0 4px 0 #333'
                    }">
              💧 喝水
            </button>
          </div>
        </div>

        <div v-for="ft in s.floatingTexts" :key="ft.id"
             class="absolute animate-float-up font-bungee text-xl md:text-2xl pointer-events-none z-30"
             :style="{ left: ft.x + '%', top: ft.y + '%' }">
          {{ ft.text }}
        </div>
      </div>
    </div>

    <div v-if="s.phase === GamePhase.ENDED"
         class="fixed inset-0 z-50 flex items-center justify-center"
         style="background: rgba(26,15,10,0.9);">
      <div class="text-center px-4">
        <div class="text-6xl mb-4">🏁</div>
        <h2 class="font-bungee text-3xl md:text-4xl mb-2" style="color: #FFD166;">比赛结束!</h2>
        <p class="text-lg md:text-xl mb-6" style="color: #FF6B35;">
          你吃下了 <strong class="text-2xl md:text-3xl">{{ s.itemsEaten }}</strong> 份{{ food.name }}!
        </p>
        <div v-if="s.opponents.length > 0" class="mb-4">
          <div class="text-xl" style="color: #F59E0B;">
            最终排名: <strong class="font-bungee text-3xl">#{{ playerRank }}</strong>
          </div>
        </div>
        <div class="text-sm opacity-70 mb-4" style="color: #FFD166;">
          正在跳转结算...
        </div>
      </div>
    </div>
  </div>
</template>
