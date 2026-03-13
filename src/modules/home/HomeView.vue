<script setup lang="ts">
import { ArrowRight, ClipboardList, History, PlayCircle, TimerReset, WifiOff } from 'lucide-vue-next'
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { useHistoryStore } from '@/app/stores/history'
import { useMatchStore } from '@/app/stores/match'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import { deriveMatchScore, getMatchElapsedMs } from '@/domain/utils/match'
import { formatClock, formatDateLabel } from '@/domain/utils/time'

const router = useRouter()
const route = useRoute()
const matchStore = useMatchStore()
const historyStore = useHistoryStore()

const showResumePrompt = ref(false)

const currentMatchScore = computed(() =>
  matchStore.currentMatch ? deriveMatchScore(matchStore.currentMatch) : { home: 0, away: 0 },
)

const latestMatches = computed(() => historyStore.matches.slice(0, 3))

watch(
  () => [route.query.resumePrompt, matchStore.hasCurrentMatch],
  () => {
    showResumePrompt.value = route.query.resumePrompt === '1' && matchStore.hasCurrentMatch
  },
  { immediate: true },
)

function closeResumePrompt() {
  showResumePrompt.value = false
  router.replace({ name: 'home' })
}

function goToNewMatch() {
  router.push({ name: 'match-setup' })
}

function resumeMatch() {
  closeResumePrompt()
  router.push({ name: 'live-match' })
}
</script>

<template>
  <main class="screen-shell space-y-5 pb-8">
    <section class="pt-3">
      <div class="inline-flex items-center gap-3 rounded-full border border-cyan-300/12 bg-cyan-300/8 px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-cyan-200/90">
        <TimerReset class="size-4" />
        Arbitragem rápida e offline
      </div>

      <h1 class="mt-5 max-w-sm font-display text-5xl uppercase leading-none tracking-[0.04em] text-white sm:text-6xl">
        Domine a partida em poucos toques
      </h1>
      <p class="mt-4 max-w-md text-sm leading-7 text-slate-400 sm:text-base">
        Abra, inicie o cronômetro, registre gols e cartões, feche a súmula. Tudo salvo localmente desde o primeiro uso.
      </p>
    </section>

    <BaseCard :elevated="true">
      <div class="space-y-4">
        <BaseButton variant="primary" size="lg" block @click="goToNewMatch">
          <ArrowRight class="size-5" />
          Nova partida
        </BaseButton>

        <BaseButton
          v-if="matchStore.currentMatch"
          variant="secondary"
          size="lg"
          block
          @click="resumeMatch"
        >
          <PlayCircle class="size-5" />
          Retomar partida em andamento
        </BaseButton>

        <div class="grid grid-cols-3 gap-3 text-left">
          <div class="rounded-[1.25rem] bg-white/6 p-3">
            <p class="text-[11px] uppercase tracking-[0.25em] text-slate-400">Jogos</p>
            <p class="mt-2 text-xl font-semibold text-white">{{ historyStore.count }}</p>
          </div>
          <div class="rounded-[1.25rem] bg-white/6 p-3">
            <p class="text-[11px] uppercase tracking-[0.25em] text-slate-400">Offline</p>
            <p class="mt-2 text-xl font-semibold text-white">100%</p>
          </div>
          <div class="rounded-[1.25rem] bg-white/6 p-3">
            <p class="text-[11px] uppercase tracking-[0.25em] text-slate-400">Autosave</p>
            <p class="mt-2 text-xl font-semibold text-white">Ativo</p>
          </div>
        </div>
      </div>
    </BaseCard>

    <BaseCard v-if="matchStore.currentMatch">
      <div class="flex items-start justify-between gap-4">
        <div>
          <p class="text-xs font-semibold uppercase tracking-[0.3em] text-emerald-300/80">Partida ativa</p>
          <h2 class="mt-3 text-xl font-semibold text-white">
            {{ matchStore.homeTeam?.name }} {{ currentMatchScore.home }} x {{ currentMatchScore.away }} {{ matchStore.awayTeam?.name }}
          </h2>
          <p class="mt-3 text-sm text-slate-400">
            {{ matchStore.statusLabel }} • {{ formatClock(getMatchElapsedMs(matchStore.currentMatch)) }}
          </p>
        </div>
        <BaseButton variant="secondary" size="sm" @click="resumeMatch">
          Abrir
        </BaseButton>
      </div>
    </BaseCard>

    <div class="grid gap-4 sm:grid-cols-2">
      <BaseButton variant="ghost" size="lg" block @click="router.push({ name: 'history' })">
        <History class="size-5" />
        Histórico
      </BaseButton>

      <BaseCard>
        <div class="flex items-start gap-3">
          <WifiOff class="mt-0.5 size-5 text-cyan-300" />
          <div>
            <p class="text-sm font-semibold text-white">Funciona sem internet</p>
            <p class="mt-2 text-sm leading-6 text-slate-400">
              Cronômetro, timeline, resumo e recuperação do jogo dependem só do dispositivo.
            </p>
          </div>
        </div>
      </BaseCard>
    </div>

    <section class="space-y-4">
      <div class="flex items-center justify-between">
        <h2 class="text-lg font-semibold text-white">Últimas partidas</h2>
        <button class="text-sm text-cyan-300" @click="router.push({ name: 'history' })">Ver tudo</button>
      </div>

      <div v-if="latestMatches.length" class="space-y-3">
        <BaseCard v-for="match in latestMatches" :key="match.id">
          <div class="flex items-center justify-between gap-4">
            <div class="min-w-0">
              <p class="text-xs uppercase tracking-[0.25em] text-slate-400">{{ formatDateLabel(match.updatedAt) }}</p>
              <p class="mt-2 truncate text-base font-semibold text-white">
                {{ match.teams[0]?.name }} {{ deriveMatchScore(match).home }} x {{ deriveMatchScore(match).away }} {{ match.teams[1]?.name }}
              </p>
            </div>
            <BaseButton
              variant="ghost"
              size="sm"
              @click="router.push({ name: 'match-summary', params: { id: match.id } })"
            >
              <ClipboardList class="size-4" />
            </BaseButton>
          </div>
        </BaseCard>
      </div>

      <EmptyState
        v-else
        eyebrow="Sem histórico"
        title="Sua primeira súmula começa aqui"
        description="Crie uma partida para testar o fluxo completo de arbitragem offline."
      >
        <BaseButton variant="primary" size="md" @click="goToNewMatch">Começar agora</BaseButton>
      </EmptyState>
    </section>

    <BaseModal
      :open="showResumePrompt"
      title="Retomar partida em andamento?"
      description="Existe uma partida salva localmente e pronta para continuar."
      @close="closeResumePrompt"
    >
      <div class="space-y-4">
        <div class="rounded-[1.25rem] bg-white/5 px-4 py-4 text-sm leading-6 text-slate-300">
          {{ matchStore.homeTeam?.name }} {{ currentMatchScore.home }} x {{ currentMatchScore.away }} {{ matchStore.awayTeam?.name }}
        </div>
        <div class="flex gap-3">
          <BaseButton variant="ghost" size="lg" block @click="closeResumePrompt">Depois</BaseButton>
          <BaseButton variant="primary" size="lg" block @click="resumeMatch">Retomar</BaseButton>
        </div>
      </div>
    </BaseModal>
  </main>
</template>
