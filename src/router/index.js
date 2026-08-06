import { createRouter, createWebHistory } from 'vue-router'
import { useGameStore } from '@/stores/game'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('@/views/HomeView.vue'),
    beforeEnter: () => {
      const store = useGameStore()
      if (store.gameStarted && store.canStart) {
        return { name: 'Game' }
      }
    },
  },
  {
    path: '/setup',
    name: 'Setup',
    component: () => import('@/views/SetupView.vue'),
    beforeEnter: () => {
      const store = useGameStore()
      if (store.gameStarted && store.canStart) {
        return { name: 'Game' }
      }
    },
  },
  {
    path: '/game',
    name: 'Game',
    component: () => import('@/views/GameView.vue'),
    beforeEnter: () => {
      const store = useGameStore()
      if (!store.canStart) return { name: 'Setup' }
    },
  },
  {
    path: '/results',
    name: 'Results',
    component: () => import('@/views/ResultsView.vue'),
    beforeEnter: () => {
      const store = useGameStore()
      if (store.playerCount === 0) return { name: 'Setup' }
    },
  },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
