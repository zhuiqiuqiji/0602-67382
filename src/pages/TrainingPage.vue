<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { usePlayer } from '@/composables/usePlayer'
import { PHYSICS_CONFIG } from '@/lib/gameTypes'
import type { TrainingType } from '@/lib/gameTypes'

const router = useRouter()
const player = usePlayer()

const trainings = [
  {
    type: 'stomach' as TrainingType,
    emoji: '🫃',
    name: '胃容量训练',
    desc: '在30秒内尽可能多次点击"扩容"按钮，锻炼你的胃！',
    duration: 30,
    color: '#FF6B35',
  },
  {
    type: 'chew' as TrainingType,
    emoji: '😮‍💨',
    name: '咀嚼训练',
    desc: '快速连点咀嚼按钮，在30秒内咀嚼次数越多经验越高！',
    duration: 30,
    color: '#FFD166',
  },
  {
    type: 'willpower' as TrainingType,
    emoji: '🔥',
    name: '意志力训练',
    desc: '按节奏精确点击吞咽按钮，连续成功提升意志力！',
    duration: 30,
    color: '#EF4444',
  },
]

type TrainState = 'select' | 'playing' | 'result'
const state = ref<TrainState>('select')
const selectedType = ref<TrainingType>('stomach')
const timeLeft = ref(0)
const count = ref(0)
const combo = ref(0)
const maxCombo = ref(0)
const gainedExp = ref(0)
let timer: ReturnType<typeof setInterval> | null = null

const selectedTraining = computed(() => trainings.find((t) => t.type === selectedType.value)!)

const targetTime = ref(0)
let rhythmTimer: ReturnType<typeof setInterval> | null = null

function startTraining(type: TrainingType) {
  selectedType.value = type
  state.value = 'playing'
  timeLeft.value = selectedTraining.value.duration
  count.value = 0
  combo.value = 0
  maxCombo.value = 0

  if (type === 'willpower') {
    targetTime.value = 2000
    if (rhythmTimer) clearInterval(rhythmTimer)
    rhythmTimer = setInterval(() => {
      targetTime.value = 1500 + Math.random() * 1500
    }, 3000 + Math.random() * 2000)
  }

  if (timer) clearInterval(timer)
  timer = setInterval(() => {
    timeLeft.value -= 1
    if (timeLeft.value <= 0) {
      finishTraining()
    }
  }, 1000)
}

function handleStomachClick() {
  if (selectedType.value !== 'stomach') return
  count.value++
}

function handleChewClick() {
  if (selectedType.value !== 'chew') return
  count.value++
}

let lastWillClick = 0
function handleWillpowerClick() {
  if (selectedType.value !== 'willpower') return
  const now = Date.now()
  const diff = Math.abs((now - lastWillClick) - targetTime.value)
  lastWillClick = now

  if (diff < 300) {
    count.value++
    combo.value++
    if (combo.value > maxCombo.value) maxCombo.value = combo.value
  } else {
    combo.value = 0
  }
}

function finishTraining() {
  if (timer) clearInterval(timer)
  if (rhythmTimer) clearInterval(rhythmTimer)

  const bonus = Math.floor(count.value / 10)
  const exp = Math.min(PHYSICS_CONFIG.EXP_PER_LEVEL, 1 + bonus + Math.floor(maxCombo.value / 5))

  const result = player.addExp(selectedType.value, exp)
  gainedExp.value = exp

  if (selectedType.value === 'chew') {
    player.addExp('chew', Math.floor(exp / 2))
  }

  state.value = 'result'
}

function backToLobby() {
  router.push('/')
}

function selectAnother() {
  state.value = 'select'
}
</script>

<template>
  <div class="relative min-h-screen overflow-hidden"
       style="background: linear-gradient(180deg, #1a0f0a 0%, #2a1a10 50%, #1a0f0a 100%);">

    <div class="relative z-10 max-w-3xl mx-auto px-4 py-8">

      <div v-if="state === 'select'" class="text-center mb-8">
        <h1 class="font-bungee text-3xl md:text-4xl mb-2" style="color: #FFD166;">💪 训练模式</h1>
        <p class="opacity-70" style="color: #FFD166;">通过训练提升你的选手属性</p>
      </div>

      <button v-if="state !== 'select'"
              @click="backToLobby"
              class="mb-4 font-bungee text-sm px-4 py-2 rounded-lg"
              style="background: rgba(61,43,31,0.8); color: #FFD166; border: 1px solid rgba(255,209,102,0.3);">
        ← 返回
      </button>

      <div v-if="state === 'select'" class="space-y-4">
        <div v-for="t in trainings" :key="t.type"
             @click="startTraining(t.type)"
             class="rounded-2xl p-5 cursor-pointer transition-all duration-150 hover:scale-[1.02] active:scale-[0.98]"
             :style="{
               background: `linear-gradient(135deg, ${t.color}30 0%, rgba(26,15,10,0.7) 100%)`,
               border: `2px solid ${t.color}80`
             }">
          <div class="flex items-start gap-4">
            <span class="text-5xl">{{ t.emoji }}</span>
            <div class="flex-1">
              <div class="font-bungee text-xl mb-1" :style="{ color: t.color }">{{ t.name }}</div>
              <div class="text-sm opacity-80 mb-2" style="color: #FFD166;">{{ t.desc }}</div>
              <div class="text-xs opacity-60" style="color: #FFD166;">时长: {{ t.duration }}秒</div>
            </div>
            <span class="font-bungee text-2xl" style="color: #FFD166;">›</span>
          </div>
        </div>

        <button @click="backToLobby"
                class="w-full mt-4 font-bungee text-base px-6 py-3 rounded-xl"
                style="background: rgba(61,43,31,0.8); color: #FFD166; border: 1px solid rgba(255,209,102,0.3);">
          ← 返回主大厅
        </button>
      </div>

      <div v-if="state === 'playing'" class="text-center">
        <div class="mb-4">
          <span class="text-6xl">{{ selectedTraining.emoji }}</span>
        </div>
        <h2 class="font-bungee text-2xl mb-2" :style="{ color: selectedTraining.color }">
          {{ selectedTraining.name }}
        </h2>

        <div class="font-bungee text-6xl md:text-7xl mb-6"
             :style="{ color: timeLeft <= 10 ? '#ef4444' : '#FF6B35' }">
          {{ timeLeft }}
        </div>

        <div class="font-bungee text-4xl mb-6" style="color: #FFD166;">
          次数: {{ count }}
          <span v-if="selectedType === 'willpower' && combo > 0" class="text-2xl ml-2" style="color: #ef4444;">
            🔥{{ combo }}连击
          </span>
        </div>

        <button v-if="selectedType === 'stomach'"
                @click="handleStomachClick"
                class="font-bungee text-3xl px-12 py-8 rounded-2xl transition-all active:scale-90 hover:scale-105"
                style="background: linear-gradient(180deg,#FF6B35,#E55A2B);
                       color: #1a0f0a;
                       border: 3px solid #FFD166;
                       box-shadow: 0 6px 0 #8B3A1A;">
          🫃 扩容！
        </button>

        <button v-else-if="selectedType === 'chew'"
                @click="handleChewClick"
                class="font-bungee text-3xl px-12 py-8 rounded-2xl transition-all active:scale-90 hover:scale-105"
                style="background: linear-gradient(180deg,#FFD166,#E5B84D);
                       color: #1a0f0a;
                       border: 3px solid #FF6B35;
                       box-shadow: 0 6px 0 #8B7A1A;">
          😮‍💨 咀嚼！
        </button>

        <button v-else-if="selectedType === 'willpower'"
                @click="handleWillpowerClick"
                class="font-bungee text-3xl px-12 py-8 rounded-2xl transition-all active:scale-90 hover:scale-105"
                style="background: linear-gradient(180deg,#EF4444,#DC2626);
                       color: #1a0f0a;
                       border: 3px solid #FFD166;
                       box-shadow: 0 6px 0 #991B1B;">
          🔥 吞咽！
        </button>
      </div>

      <div v-if="state === 'result'" class="text-center">
        <div class="text-6xl mb-4">🎉</div>
        <h2 class="font-bungee text-3xl mb-2" style="color: #FFD166;">训练完成！</h2>

        <div class="rounded-2xl p-6 my-6"
             style="background: rgba(61,43,31,0.7); border: 2px solid rgba(255,209,102,0.2);">

          <div class="grid grid-cols-2 gap-4 mb-4">
            <div>
              <div class="text-sm opacity-70 mb-1" style="color: #FFD166;">训练次数</div>
              <div class="font-bungee text-3xl" style="color: #FF6B35;">{{ count }}</div>
            </div>
            <div v-if="selectedType === 'willpower'">
              <div class="text-sm opacity-70 mb-1" style="color: #FFD166;">最高连击</div>
              <div class="font-bungee text-3xl" style="color: #ef4444;">{{ maxCombo }}</div>
            </div>
            <div>
              <div class="text-sm opacity-70 mb-1" style="color: #FFD166;">获得经验</div>
              <div class="font-bungee text-3xl" style="color: #22c55e;">+{{ gainedExp }}</div>
            </div>
          </div>

          <div class="pt-4 border-t border-yellow-500/20">
            <div class="text-sm opacity-70 mb-2" style="color: #FFD166;">
              {{ selectedTraining.name.replace('训练', '') }}属性
            </div>
            <div class="flex items-center gap-2">
              <span class="text-2xl">{{ selectedTraining.emoji }}</span>
              <div class="flex-1">
                <div class="flex justify-between text-sm mb-1" style="color: #FFD166;">
                  <span class="font-bungee">Lv.{{ player.getLevel(selectedType) }}</span>
                  <span>{{ player.getExp(selectedType) }}/{{ PHYSICS_CONFIG.EXP_PER_LEVEL }}</span>
                </div>
                <div class="h-3 rounded-full overflow-hidden" style="background: rgba(26,15,10,0.7);">
                  <div class="h-full rounded-full transition-all"
                       :style="{ width: player.getExpProgress(selectedType) * 100 + '%', background: `linear-gradient(90deg, ${selectedTraining.color}, #FFD166)` }">
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="flex gap-3 justify-center flex-wrap">
          <button @click="selectAnother"
                  class="font-bungee text-lg px-8 py-3 rounded-xl transition-all hover:scale-105 active:scale-95"
                  style="background: rgba(61,43,31,0.8); color: #FFD166; border: 2px solid rgba(255,209,102,0.3);">
            🔄 继续训练
          </button>
          <button @click="backToLobby"
                  class="font-bungee text-lg px-8 py-3 rounded-xl transition-all hover:scale-105 active:scale-95"
                  style="background: linear-gradient(180deg,#FF6B35,#E55A2B);
                         color: #1a0f0a;
                         border: 2px solid #FFD166;
                         box-shadow: 0 4px 0 #8B3A1A;">
            🏠 主大厅
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
