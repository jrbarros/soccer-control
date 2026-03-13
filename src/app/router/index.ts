import { createRouter, createWebHistory } from 'vue-router'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'splash',
      component: () => import('@/modules/splash/SplashView.vue'),
    },
    {
      path: '/home',
      name: 'home',
      component: () => import('@/modules/home/HomeView.vue'),
    },
    {
      path: '/match/new',
      name: 'match-setup',
      component: () => import('@/modules/match-setup/MatchSetupView.vue'),
    },
    {
      path: '/match/live',
      name: 'live-match',
      component: () => import('@/modules/live-match/LiveMatchView.vue'),
    },
    {
      path: '/summary/:id',
      name: 'match-summary',
      component: () => import('@/modules/match-summary/MatchSummaryView.vue'),
    },
    {
      path: '/history',
      name: 'history',
      component: () => import('@/modules/history/HistoryView.vue'),
    },
  ],
  scrollBehavior() {
    return { top: 0 }
  },
})
