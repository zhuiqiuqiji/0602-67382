<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useGame } from '@/composables/useGame'
import { getRankLabel, getRankEmoji, getRankColor } from '@/lib/gameTypes'

const router = useRouter()
const game = useGame()

const hotDogs = game.state.hotDogsEaten
const rank = game.getRank()
const rankLabel = getRankLabel(rank)
const rankEmoji = getRankEmoji(rank)
const rankColor = getRankColor(rank)

function playAgain() {
  game.resetGame()
  router.push('/')
}
</script>

<template>
  <div class="relative flex flex-col items-center justify-center min-h-screen overflow-hidden"
       style="background: linear-gradient(135deg, #1a0f0a 0%, #3D2B1F 50%, #1a0f0a 100%);">

    <div class="absolute inset-0 pointer-events-none"
         style="background: radial-gradient(ellipse at 50% 30%, rgba(255,209,102,0.1) 0%, transparent 60%);">
    </div>

    <div class="absolute inset-0 overflow-hidden pointer-events-none">
      <div v-for="i in 12" :key="i"
           class="absolute text-4xl opacity-5"
           :style="{
             left: `${(i - 1) * 9}%`,
             top: `${5 + (i % 4) * 22}%`,
             transform: `rotate(${i * 30}deg)`
           }">
        🌭
      </div>
    </div>

    <div class="relative z-10 text-center px-4">
      <div class="text-8xl mb-4">{{ rankEmoji }}</div>

      <h1 class="font-bungee text-5xl md:text-7xl mb-4"
          :style="{ color: rankColor, textShadow: `0 0 30px ${rankColor}40` }">
        {{ rankLabel }}
      </h1>

      <div class="relative inline-block mb-8">
        <div class="font-bungee text-8xl md:text-9xl" style="color: #FFD166; text-shadow: 3px 3px 0 #3D2B1F;">
          {{ hotDogs }}
        </div>
        <div class="font-bungee text-2xl" style="color: #FF6B35;">根热狗</div>
      </div>

      <div class="max-w-sm mx-auto mb-8 rounded-2xl p-6"
           style="background: rgba(61,43,31,0.7); border: 2px solid rgba(255,209,102,0.2);">

        <div class="grid grid-cols-2 gap-4 text-center">
          <div>
            <div class="text-sm mb-1" style="color: rgba(255,209,102,0.6);">评级</div>
            <div class="font-bungee text-2xl" :style="{ color: rankColor }">{{ rankEmoji }} {{ rankLabel }}</div>
          </div>
          <div>
            <div class="text-sm mb-1" style="color: rgba(255,209,102,0.6);">连击最高</div>
            <div class="font-bungee text-2xl" style="color: #FF6B35;">🔥 {{ game.state.maxCombo }}</div>
          </div>
        </div>
      </div>

      <div class="flex flex-col items-center gap-3">
        <button @click="playAgain"
                class="font-bungee text-xl px-10 py-3 rounded-xl transition-all duration-200 hover:scale-105 active:scale-95 animate-pulse-glow"
                style="background: linear-gradient(180deg, #FF6B35 0%, #E55A2B 100%);
                       color: #1a0f0a;
                       border: 3px solid #FFD166;
                       box-shadow: 0 6px 0 #8B3A1A, 0 8px 20px rgba(0,0,0,0.4);">
          🔄 再来一局！
        </button>
      </div>
    </div>
  </div>
</template>
