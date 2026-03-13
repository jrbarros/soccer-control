<script setup lang="ts">
import { ArrowLeft, ClipboardList, Share2 } from 'lucide-vue-next'
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { useHistoryStore } from '@/app/stores/history'
import { useToastStore } from '@/app/stores/toast'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import { buildShareSummary, deriveMatchScore, getTimelineGroups, makeEventTimeLabel } from '@/domain/utils/match'
import { formatClock, formatDateTime } from '@/domain/utils/time'

const route = useRoute()
const router = useRouter()
const historyStore = useHistoryStore()
const toastStore = useToastStore()

const match = ref(await historyStore.getById(String(route.params.id)))

const score = computed(() => (match.value ? deriveMatchScore(match.value) : { home: 0, away: 0 }))
const groups = computed(() => (match.value ? getTimelineGroups(match.value) : { goals: [], cards: [] }))

if (!match.value) {
  toastStore.push({
    tone: 'warning',
    title: 'Resumo não encontrado',
  })
}

async function shareSummary() {
  if (!match.value) {
    return
  }

  const text = buildShareSummary(match.value)

  if (navigator.share) {
    await navigator.share({
      title: 'Resumo da partida',
      text,
    })
  } else if (navigator.clipboard) {
    await navigator.clipboard.writeText(text)
    toastStore.push({
      tone: 'success',
      title: 'Resumo copiado',
      description: 'O texto foi copiado para a área de transferência.',
    })
  }
}
</script>

<template>
  <main class="screen-shell space-y-5">
    <header class="flex items-center justify-between gap-3">
      <BaseButton variant="ghost" size="sm" @click="router.push({ name: 'home' })">
        <ArrowLeft class="size-4" />
        Home
      </BaseButton>
      <p class="text-xs uppercase tracking-[0.3em] text-slate-400">Resumo final</p>
    </header>

    <template v-if="match">
      <BaseCard :elevated="true">
        <p class="text-xs uppercase tracking-[0.35em] text-emerald-300/80">Encerrada</p>
        <h1 class="mt-4 font-display text-6xl uppercase leading-none tracking-[0.05em] text-white">
          {{ match.teams[0]?.name }}
        </h1>
        <div class="mt-4 font-display text-7xl leading-none tracking-[0.08em] text-white">
          {{ score.home }}<span class="mx-2 text-slate-500">x</span>{{ score.away }}
        </div>
        <p class="mt-4 font-display text-5xl uppercase leading-none tracking-[0.05em] text-white">
          {{ match.teams[1]?.name }}
        </p>

        <div class="mt-6 grid grid-cols-2 gap-3 text-left sm:grid-cols-4">
          <div class="rounded-[1.25rem] bg-white/6 p-3">
            <p class="text-[11px] uppercase tracking-[0.25em] text-slate-400">Tempo</p>
            <p class="mt-2 text-lg font-semibold text-white">{{ formatClock(match.timer.elapsedMs) }}</p>
          </div>
          <div class="rounded-[1.25rem] bg-white/6 p-3">
            <p class="text-[11px] uppercase tracking-[0.25em] text-slate-400">Eventos</p>
            <p class="mt-2 text-lg font-semibold text-white">{{ match.events.length }}</p>
          </div>
          <div class="rounded-[1.25rem] bg-white/6 p-3">
            <p class="text-[11px] uppercase tracking-[0.25em] text-slate-400">Início</p>
            <p class="mt-2 text-sm font-semibold text-white">{{ formatDateTime(match.timer.startedAt) }}</p>
          </div>
          <div class="rounded-[1.25rem] bg-white/6 p-3">
            <p class="text-[11px] uppercase tracking-[0.25em] text-slate-400">Fim</p>
            <p class="mt-2 text-sm font-semibold text-white">{{ formatDateTime(match.endedAt) }}</p>
          </div>
        </div>
      </BaseCard>

      <div class="grid gap-4 sm:grid-cols-2">
        <BaseButton variant="primary" size="lg" block @click="router.push({ name: 'history' })">
          <ClipboardList class="size-5" />
          Ver histórico
        </BaseButton>
        <BaseButton variant="secondary" size="lg" block @click="shareSummary">
          <Share2 class="size-5" />
          Compartilhar resumo
        </BaseButton>
      </div>

      <BaseCard>
        <h2 class="text-lg font-semibold text-white">Gols</h2>
        <div v-if="groups.goals.length" class="mt-4 space-y-3">
          <div
            v-for="event in groups.goals"
            :key="event.id"
            class="rounded-[1.2rem] bg-white/5 px-4 py-4 text-sm text-slate-200"
          >
            <span class="text-emerald-300">{{ makeEventTimeLabel(event) }}</span>
            {{ event.playerId ? ' • ' : ' • Sem jogador • ' }}
            {{ match.players.find((player) => player.id === event.playerId)?.name ?? 'Sem jogador' }}
            • {{ match.teams.find((team) => team.id === event.teamId)?.name }}
            <span v-if="event.note" class="text-slate-400"> • {{ event.note }}</span>
          </div>
        </div>
        <p v-else class="mt-4 text-sm text-slate-400">Nenhum gol registrado.</p>
      </BaseCard>

      <BaseCard>
        <h2 class="text-lg font-semibold text-white">Cartões</h2>
        <div v-if="groups.cards.length" class="mt-4 space-y-3">
          <div
            v-for="event in groups.cards"
            :key="event.id"
            class="rounded-[1.2rem] bg-white/5 px-4 py-4 text-sm text-slate-200"
          >
            <span :class="event.type === 'yellow_card' ? 'text-amber-300' : 'text-rose-300'">
              {{ makeEventTimeLabel(event) }}
            </span>
            • {{ event.type === 'yellow_card' ? 'Amarelo' : 'Vermelho' }}
            • {{ match.players.find((player) => player.id === event.playerId)?.name ?? 'Sem identificação' }}
            • {{ match.teams.find((team) => team.id === event.teamId)?.name }}
            <span v-if="event.note" class="text-slate-400"> • {{ event.note }}</span>
          </div>
        </div>
        <p v-else class="mt-4 text-sm text-slate-400">Nenhum cartão registrado.</p>
      </BaseCard>

      <BaseCard>
        <h2 class="text-lg font-semibold text-white">Metadados</h2>
        <div class="mt-4 space-y-3 text-sm text-slate-300">
          <p>Árbitro: <span class="text-white">{{ match.refereeName || 'Não informado' }}</span></p>
          <p>Local: <span class="text-white">{{ match.location || 'Não informado' }}</span></p>
          <p>Duração planejada: <span class="text-white">{{ match.durationMinutes }} minutos</span></p>
          <p>Total de tempos: <span class="text-white">{{ match.totalPeriods }}</span></p>
        </div>
      </BaseCard>
    </template>

    <EmptyState
      v-else
      eyebrow="Sem resumo"
      title="Esta partida não está no histórico"
      description="Volte para a home ou consulte outra partida salva localmente."
    >
      <BaseButton variant="primary" size="md" @click="router.push({ name: 'history' })">Abrir histórico</BaseButton>
    </EmptyState>
  </main>
</template>
