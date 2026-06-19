<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()

function startGame() {
  router.push('/game')
}
</script>

<template>
  <div class="relative flex flex-col items-center justify-center min-h-screen overflow-hidden"
       style="background: linear-gradient(135deg, #1a0f0a 0%, #3D2B1F 40%, #FF6B35 100%);">

    <div class="absolute inset-0 overflow-hidden pointer-events-none">
      <div v-for="i in 8" :key="i"
           class="absolute text-6xl opacity-10 animate-bob"
           :style="{
             left: `${(i - 1) * 13}%`,
             top: `${10 + (i % 3) * 25}%`,
             animationDelay: `${i * 0.3}s`,
             animationDuration: `${2 + (i % 3)}s`
           }">
        🌭
      </div>
    </div>

    <div class="absolute top-0 left-0 right-0 h-1/3 pointer-events-none"
         style="background: radial-gradient(ellipse at 50% 0%, rgba(255,107,53,0.15) 0%, transparent 70%);">
    </div>

    <div class="relative z-10 text-center px-4">
      <div class="text-8xl mb-4 animate-bob" style="animation-duration: 3s;">🌭</div>

      <h1 class="font-bungee text-6xl md:text-8xl tracking-wider mb-2"
          style="color: #FFD166; text-shadow: 3px 3px 0 #3D2B1F, -1px -1px 0 #FF6B35, 0 0 40px rgba(255,209,102,0.3);">
        HOT DOG
      </h1>
      <h2 class="font-bungee text-3xl md:text-5xl tracking-wider mb-8"
          style="color: #FF6B35; text-shadow: 2px 2px 0 #3D2B1F, 0 0 20px rgba(255,107,53,0.3);">
        大胃王挑战赛
      </h2>

      <div class="max-w-md mx-auto mb-10 rounded-2xl p-6 backdrop-blur-sm"
           style="background: rgba(61,43,31,0.7); border: 2px solid rgba(255,209,102,0.3);">

        <div class="text-left space-y-3 text-base" style="color: #FFD166;">
          <div class="flex items-start gap-3">
            <span class="text-2xl">🌭</span>
            <span>点击热狗<strong>咬一口</strong>，开启进食</span>
          </div>
          <div class="flex items-start gap-3">
            <span class="text-2xl">😮‍💨</span>
            <span>快速点击<strong>咀嚼</strong>按钮完成咀嚼</span>
          </div>
          <div class="flex items-start gap-3">
            <span class="text-2xl">gulp</span>
            <span>咀嚼充分后<strong>吞咽</strong>，嚼不够会噎住！</span>
          </div>
          <div class="flex items-start gap-3">
            <span class="text-2xl">💧</span>
            <span>喝水可<strong>消除吞咽冷却</strong>，但消耗时间</span>
          </div>
          <div class="flex items-start gap-3">
            <span class="text-2xl">⏱️</span>
            <span><strong>10分钟</strong>内尽可能多吃热狗！</span>
          </div>
        </div>
      </div>

      <button @click="startGame"
              class="font-bungee text-2xl md:text-3xl px-12 py-4 rounded-2xl transition-all duration-200 hover:scale-105 active:scale-95 animate-pulse-glow"
              style="background: linear-gradient(180deg, #FF6B35 0%, #E55A2B 100%);
                     color: #1a0f0a;
                     border: 3px solid #FFD166;
                     box-shadow: 0 6px 0 #8B3A1A, 0 8px 20px rgba(0,0,0,0.4);">
        🏁 开始比赛！
      </button>

      <p class="mt-6 text-sm opacity-50" style="color: #FFD166;">
        在10分钟内挑战你的极限！
      </p>
    </div>
  </div>
</template>
