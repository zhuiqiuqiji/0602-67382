<script setup lang="ts">
import { onMounted } from 'vue'
import { useGame } from '@/composables/useGame'
import { useRouter } from 'vue-router'
import { MouthState, GamePhase } from '@/lib/gameTypes'

const router = useRouter()
const game = useGame()

onMounted(() => {
  if (game.state.phase !== GamePhase.PLAYING) {
    game.startGame()
  }
})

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
      <div class="text-6xl animate-shake font-bungee" style="color: #ff4444; text-shadow: 0 0 20px rgba(255,0,0,0.5);">
        😵 噎住了！
      </div>
    </div>

    <header class="relative z-10 flex items-center justify-between px-4 py-3"
            style="background: rgba(26,15,10,0.8); border-bottom: 2px solid rgba(255,209,102,0.2);">
      <div class="flex items-center gap-3">
        <span class="text-3xl">🌭</span>
        <span class="font-bungee text-2xl" style="color: #FFD166;">{{ s.hotDogsEaten }}</span>
      </div>

      <div class="font-bungee text-3xl md:text-4xl transition-colors duration-300"
           :style="{ color: game.isTimeLow() ? '#ff4444' : '#FF6B35' }">
        {{ game.getTimeDisplay() }}
      </div>

      <div class="flex items-center gap-2">
        <span class="text-2xl">🔥</span>
        <span class="font-bungee text-xl" style="color: #FF6B35;">{{ s.comboCount }}</span>
      </div>
    </header>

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

      <div class="relative z-10 w-full max-w-2xl mx-auto px-4 pb-4">
        <div class="relative flex items-end justify-center gap-6 md:gap-12 mb-6"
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
                <div v-if="s.hotDogsEaten < 50" class="text-8xl md:text-9xl transition-transform">
                  🌭
                </div>

                <div class="absolute -top-4 -right-4 text-sm font-bungee rounded-full px-2 py-0.5"
                     style="background: #FF6B35; color: #1a0f0a;">
                  x{{ s.currentBites }}/3
                </div>

                <div v-if="game.canBite()"
                     class="absolute -top-6 left-1/2 -translate-x-1/2 text-sm animate-bob"
                     style="color: #FFD166; animation-duration: 1s;">
                  👆 点击咬一口!
                </div>
              </div>
            </div>

            <div class="w-40 h-3 rounded-full overflow-hidden"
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

            <div class="relative text-7xl md:text-8xl">
              🥤
              <div class="absolute bottom-0 left-0 right-0 overflow-hidden rounded-b-full transition-all duration-300"
                   :style="{
                     height: `${(s.waterLevel / 5) * 60}%`,
                     background: 'linear-gradient(180deg, rgba(100,180,255,0.4), rgba(60,140,255,0.6))'
                   }">
              </div>
            </div>

            <div class="text-xs font-bungee" style="color: #64B4FF;">
              💧 {{ s.waterLevel }}/5
            </div>

            <div v-if="s.waterLevel === 0"
                 class="text-xs cursor-pointer underline"
                 style="color: #FFD166;"
                 @click.stop="game.refillWater()">
              🔄 续水
            </div>
          </div>
        </div>

        <div class="relative flex items-center justify-center gap-2 mb-4 px-4 py-3 rounded-xl"
             style="background: rgba(61,43,31,0.6); border: 1px solid rgba(255,209,102,0.2);">

          <div class="flex items-center gap-2 mr-4">
            <span class="text-3xl transition-transform"
                  :class="{ 'animate-chomp': s.chompAnim, 'animate-swallow': s.swallowAnim }">
              <template v-if="s.isChoking">😵</template>
              <template v-else-if="s.mouthState === MouthState.EMPTY">😐</template>
              <template v-else-if="s.mouthState === MouthState.DRINKING">🥤</template>
              <template v-else-if="s.mouthState === MouthState.READY_TO_SWALLOW">😋</template>
              <template v-else-if="s.mouthState === MouthState.SWALLOWING">🤤</template>
              <template v-else>😮</template>
            </span>

            <div v-if="s.mouthState !== MouthState.EMPTY && s.mouthState !== MouthState.DRINKING"
                 class="w-24 h-3 rounded-full overflow-hidden"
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
              {{ s.chewCount }}/4 咀嚼
            </div>

            <div v-if="s.swallowCooldownRemaining > 0"
                 class="text-xs ml-2" style="color: #ff8888;">
              ⏳ 冷却 {{ s.swallowCooldownRemaining }}s
            </div>
          </div>
        </div>

        <div class="flex items-center justify-center gap-3 mb-4">
          <button @click="handleBiteClick"
                  class="font-bungee text-lg px-6 py-3 rounded-xl transition-all duration-100 active:scale-90"
                  :class="game.canBite() ? 'hover:scale-105' : 'opacity-40 cursor-not-allowed'"
                  :style="{
                    background: game.canBite()
                      ? 'linear-gradient(180deg, #FF6B35, #E55A2B)'
                      : 'linear-gradient(180deg, #666, #555)',
                    color: '#1a0f0a',
                    border: '2px solid ' + (game.canBite() ? '#FFD166' : '#444'),
                    boxShadow: game.canBite() ? '0 4px 0 #8B3A1A' : '0 4px 0 #333'
                  }">
            🌭 咬一口
          </button>

          <button @click="handleChewClick"
                  class="font-bungee text-lg px-6 py-3 rounded-xl transition-all duration-100 active:scale-90"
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
                  class="font-bungee text-lg px-6 py-3 rounded-xl transition-all duration-100 active:scale-90"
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
                  class="font-bungee text-base px-5 py-2 rounded-xl transition-all duration-100 active:scale-90"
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
           class="absolute animate-float-up font-bungee text-2xl pointer-events-none z-30"
           :style="{ left: ft.x + '%', top: ft.y + '%' }">
        {{ ft.text }}
      </div>
    </div>

    <div v-if="s.phase === GamePhase.ENDED"
         class="fixed inset-0 z-50 flex items-center justify-center"
         style="background: rgba(26,15,10,0.9);">
      <div class="text-center">
        <div class="text-6xl mb-4">🏁</div>
        <h2 class="font-bungee text-4xl mb-2" style="color: #FFD166;">比赛结束!</h2>
        <p class="text-xl mb-6" style="color: #FF6B35;">
          你吃下了 <strong class="text-3xl">{{ s.hotDogsEaten }}</strong> 根热狗！
        </p>
        <button @click="goToResult"
                class="font-bungee text-xl px-8 py-3 rounded-xl transition-all duration-100 hover:scale-105 active:scale-95"
                style="background: linear-gradient(180deg, #FF6B35, #E55A2B);
                       color: #1a0f0a;
                       border: 2px solid #FFD166;
                       box-shadow: 0 4px 0 #8B3A1A;">
          🏆 查看成绩
        </button>
      </div>
    </div>
  </div>
</template>
