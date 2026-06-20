<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { usePlayer } from '@/composables/usePlayer'
import { useTournament } from '@/composables/useTournament'
import { useGame } from '@/composables/useGame'
import { FOODS, FoodType, AI_OPPONENTS, PHYSICS_CONFIG, GameMode } from '@/lib/gameTypes'

const router = useRouter()
const player = usePlayer()
const tournament = useTournament()
const game = useGame()

const selectedFood = ref<FoodType>(FoodType.HOTDOG)
const foods = Object.values(FOODS)

const modeConfigs = [
  {
    id: 'quick',
    name: '快速比赛',
    emoji: '⚡',
    desc: '10分钟单人挑战，刷分获取属性经验',
    color: '#FF6B35',
  },
  {
    id: 'training',
    name: '训练模式',
    emoji: '💪',
    desc: '三种训练小游戏，提升核心属性',
    color: '#3B82F6',
  },
  {
    id: 'tournament',
    name: '锦标赛',
    emoji: '🏆',
    desc: '4轮单败淘汰赛，登顶冠军之路',
    color: '#F59E0B',
  },
  {
    id: 'online',
    name: '在线对战',
    emoji: '🌐',
    desc: '4人实时同步进食，与AI高手对决',
    color: '#10B981',
  },
]

const stomachCap = computed(() => player.getStomachCapacity())
const chewEff = computed(() => (player.getChewEfficiency() * 100 - 100).toFixed(0))
const swallowBonus = computed(() => (100 - player.getSwallowSpeedMultiplier() * 100).toFixed(0))

function selectFood(f: FoodType) {
  selectedFood.value = f
}

function startQuick() {
  game.resetGame()
  game.startGame({ foodType: selectedFood.value, mode: GameMode.QUICK, duration: 600 })
  router.push('/game')
}

function goTraining() {
  router.push('/training')
}

function startTournament() {
  tournament.startTournament()
  router.push('/tournament')
}

function startOnline() {
  const opponents = [...AI_OPPONENTS].sort(() => Math.random() - 0.5).slice(0, 3)
  game.resetGame()
  game.startGame({ foodType: selectedFood.value, opponents, mode: GameMode.ONLINE, duration: 600 })
  router.push('/online')
}
</script>

<template>
  <div class="relative min-h-screen overflow-hidden"
       style="background: linear-gradient(135deg, #1a0f0a 0%, #3D2B1F 40%, #1a0f0a 100%);">

    <div class="absolute inset-0 pointer-events-none"
         style="background: radial-gradient(ellipse at 30% 20%, rgba(255,107,53,0.1) 0%, transparent 60%);">
    </div>

    <div class="relative z-10 max-w-6xl mx-auto px-4 py-6 md:py-10">

      <header class="text-center mb-8">
        <div class="inline-flex items-center gap-3 mb-2">
          <span class="text-5xl animate-bob" style="animation-duration: 3s;">🌭</span>
          <h1 class="font-bungee text-4xl md:text-5xl tracking-wider"
              style="color: #FFD166; text-shadow: 3px 3px 0 #3D2B1F;">
            热狗大胃王
          </h1>
          <span class="text-5xl animate-bob" style="animation-duration: 3s; animation-delay: 0.5s;">🏆</span>
        </div>
        <p class="text-sm md:text-base opacity-70" style="color: #FFD166;">v2.0 · 属性成长 · 多食物 · 锦标赛 · 在线对战</p>
      </header>

      <div class="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6">

        <div class="md:col-span-4 rounded-2xl p-5"
             style="background: rgba(61,43,31,0.7); border: 2px solid rgba(255,209,102,0.25);">
          <h2 class="font-bungee text-xl mb-4 flex items-center gap-2" style="color: #FFD166;">
            <span>🧑‍🍳</span> 选手属性
          </h2>

          <div class="space-y-4">

            <div>
              <div class="flex justify-between items-center mb-1">
                <span class="flex items-center gap-1.5 text-sm" style="color: #FFD166;">
                  <span>🫃</span> 胃容量
                </span>
                <span class="font-bungee text-sm" style="color: #FF6B35;">Lv.{{ player.state.stomachLevel }} · {{ stomachCap }}</span>
              </div>
              <div class="h-2.5 rounded-full overflow-hidden" style="background: rgba(26,15,10,0.7);">
                <div class="h-full rounded-full transition-all"
                     :style="{ width: player.getExpProgress('stomach') * 100 + '%', background: 'linear-gradient(90deg,#FF6B35,#FFD166)' }">
                </div>
              </div>
              <div class="text-xs mt-0.5 opacity-60" style="color: #FFD166;">
                经验 {{ player.getExp('stomach') }}/{{ PHYSICS_CONFIG.EXP_PER_LEVEL }}
              </div>
            </div>

            <div>
              <div class="flex justify-between items-center mb-1">
                <span class="flex items-center gap-1.5 text-sm" style="color: #FFD166;">
                  <span>😮‍💨</span> 咀嚼速度
                </span>
                <span class="font-bungee text-sm" style="color: #FF6B35;">Lv.{{ player.state.chewLevel }} · +{{ chewEff }}%</span>
              </div>
              <div class="h-2.5 rounded-full overflow-hidden" style="background: rgba(26,15,10,0.7);">
                <div class="h-full rounded-full transition-all"
                     :style="{ width: player.getExpProgress('chew') * 100 + '%', background: 'linear-gradient(90deg,#FFD166,#FF6B35)' }">
                </div>
              </div>
              <div class="text-xs mt-0.5 opacity-60" style="color: #FFD166;">
                经验 {{ player.getExp('chew') }}/{{ PHYSICS_CONFIG.EXP_PER_LEVEL }}
              </div>
            </div>

            <div>
              <div class="flex justify-between items-center mb-1">
                <span class="flex items-center gap-1.5 text-sm" style="color: #FFD166;">
                  <span>🔥</span> 意志力
                </span>
                <span class="font-bungee text-sm" style="color: #FF6B35;">Lv.{{ player.state.willpowerLevel }} · -{{ swallowBonus }}%冷却</span>
              </div>
              <div class="h-2.5 rounded-full overflow-hidden" style="background: rgba(26,15,10,0.7);">
                <div class="h-full rounded-full transition-all"
                     :style="{ width: player.getExpProgress('willpower') * 100 + '%', background: 'linear-gradient(90deg,#EF4444,#FF6B35)' }">
                </div>
              </div>
              <div class="text-xs mt-0.5 opacity-60" style="color: #FFD166;">
                经验 {{ player.getExp('willpower') }}/{{ PHYSICS_CONFIG.EXP_PER_LEVEL }}
              </div>
            </div>

            <div class="pt-2 text-xs opacity-70" style="color: #FFD166;">
              💡 完成比赛和训练可获得属性经验
            </div>
          </div>
        </div>

        <div class="md:col-span-8 space-y-4">

          <div class="rounded-2xl p-5"
               style="background: rgba(61,43,31,0.7); border: 2px solid rgba(255,209,102,0.25);">
            <h2 class="font-bungee text-xl mb-3 flex items-center gap-2" style="color: #FFD166;">
              <span>🍽️</span> 选择食物
            </h2>
            <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
              <button v-for="f in foods" :key="f.id"
                      @click="selectFood(f.id)"
                      class="rounded-xl p-3 transition-all duration-150 active:scale-95"
                      :style="selectedFood === f.id ? {
                        background: 'linear-gradient(180deg,#FF6B35,#E55A2B)',
                        border: '2px solid #FFD166',
                        boxShadow: '0 4px 0 #8B3A1A'
                      } : {
                        background: 'rgba(26,15,10,0.7)',
                        border: '2px solid rgba(255,209,102,0.2)',
                      }">
                <div class="text-4xl mb-1">{{ f.emoji }}</div>
                <div class="font-bungee text-sm"
                     :style="{ color: selectedFood === f.id ? '#1a0f0a' : '#FFD166' }">
                  {{ f.name }}
                </div>
                <div class="text-xs mt-1 opacity-80"
                     :style="{ color: selectedFood === f.id ? '#1a0f0a' : '#FFD166' }">
                  咀嚼{{ f.chewPerBite }}次 · 分{{ f.scorePerItem }}
                </div>
              </button>
            </div>
          </div>

          <div class="rounded-2xl p-5"
               style="background: rgba(61,43,31,0.7); border: 2px solid rgba(255,209,102,0.25);">
            <h2 class="font-bungee text-xl mb-3 flex items-center gap-2" style="color: #FFD166;">
              <span>🎮</span> 选择模式
            </h2>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">

              <button v-for="m in modeConfigs" :key="m.id"
                      @click="
                        m.id === 'quick' && startQuick();
                        m.id === 'training' && goTraining();
                        m.id === 'tournament' && startTournament();
                        m.id === 'online' && startOnline();
                      "
                      class="text-left rounded-xl p-4 transition-all duration-150 hover:scale-[1.02] active:scale-[0.98]"
                      :style="{
                        background: `linear-gradient(135deg, ${m.color}40 0%, rgba(26,15,10,0.7) 100%)`,
                        border: `2px solid ${m.color}80`
                      }">
                <div class="flex items-start gap-3">
                  <span class="text-4xl">{{ m.emoji }}</span>
                  <div class="flex-1">
                    <div class="font-bungee text-lg mb-1"
                         :style="{ color: m.color }">
                      {{ m.name }}
                    </div>
                    <div class="text-sm opacity-80" style="color: #FFD166;">
                      {{ m.desc }}
                    </div>
                  </div>
                  <span class="font-bungee text-2xl" style="color: #FFD166;">›</span>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
