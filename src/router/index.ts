import { createRouter, createWebHistory } from 'vue-router'
import LobbyPage from '@/pages/LobbyPage.vue'
import GamePage from '@/pages/GamePage.vue'
import ResultPage from '@/pages/ResultPage.vue'
import TrainingPage from '@/pages/TrainingPage.vue'
import TournamentPage from '@/pages/TournamentPage.vue'
import OnlinePage from '@/pages/OnlinePage.vue'

const routes = [
  {
    path: '/',
    name: 'home',
    component: LobbyPage,
  },
  {
    path: '/game',
    name: 'game',
    component: GamePage,
  },
  {
    path: '/result',
    name: 'result',
    component: ResultPage,
  },
  {
    path: '/training',
    name: 'training',
    component: TrainingPage,
  },
  {
    path: '/tournament',
    name: 'tournament',
    component: TournamentPage,
  },
  {
    path: '/online',
    name: 'online',
    component: OnlinePage,
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
