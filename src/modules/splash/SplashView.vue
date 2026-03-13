<script setup lang="ts">
import { TimerReset } from 'lucide-vue-next'
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'

import { useMatchStore } from '@/app/stores/match'

const router = useRouter()
const matchStore = useMatchStore()

onMounted(() => {
  window.setTimeout(() => {
    router.replace(
      matchStore.hasCurrentMatch
        ? { name: 'home', query: { resumePrompt: '1' } }
        : { name: 'home' },
    )
  }, 1200)
})
</script>

<template>
  <main class="flex min-h-screen items-center justify-center overflow-hidden px-6">
    <div class="relative w-full max-w-sm text-center">
      <div class="absolute inset-0 rounded-full bg-cyan-400/10 blur-3xl" />
      <div class="relative rounded-[2rem] border border-white/10 bg-slate-950/50 px-8 py-12 backdrop-blur-xl">
        <div class="mx-auto flex size-20 items-center justify-center rounded-[1.8rem] bg-[linear-gradient(135deg,_#16d5ff_0%,_#38ef7d_100%)] text-slate-950 shadow-[0_20px_60px_rgba(22,213,255,0.3)]">
          <TimerReset class="size-10" />
        </div>
        <p class="mt-7 text-xs font-semibold uppercase tracking-[0.42em] text-cyan-300/80">Offline first</p>
        <h1 class="mt-4 font-display text-5xl uppercase tracking-[0.06em] text-white">Racha Arbitragem</h1>
        <p class="mt-4 text-sm leading-6 text-slate-400">
          Cronômetro confiável, placar imediato e lançamento rápido para jogos de racha.
        </p>
      </div>
    </div>
  </main>
</template>
