<script setup lang="ts">
import { ArrowLeft, Clock3, Flag, List, Pause, Play, RotateCcw } from 'lucide-vue-next'
import { computed, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'

import { useHistoryStore } from '@/app/stores/history'
import { useMatchStore } from '@/app/stores/match'
import { useToastStore } from '@/app/stores/toast'
import CardEventModal from '@/components/match/CardEventModal.vue'
import ConfirmEndMatchModal from '@/components/match/ConfirmEndMatchModal.vue'
import EventsTimeline from '@/components/match/EventsTimeline.vue'
import GoalEventModal from '@/components/match/GoalEventModal.vue'
import ScoreBoard from '@/components/match/ScoreBoard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import type { MatchEvent, MatchEventType } from '@/domain/types/match'
import { formatClock } from '@/domain/utils/time'

const router = useRouter()
const matchStore = useMatchStore()
const historyStore = useHistoryStore()
const toastStore = useToastStore()

if (!matchStore.currentMatch) {
  await router.replace({ name: 'home' })
}

const goalModalState = reactive<{
  open: boolean
  teamId: string | null
  timestampMs: number
  editingEvent: MatchEvent | null
}>({
  open: false,
  teamId: null,
  timestampMs: 0,
  editingEvent: null,
})

const cardModalState = reactive<{
  open: boolean
  type: MatchEventType
  timestampMs: number
  editingEvent: MatchEvent | null
}>({
  open: false,
  type: 'yellow_card',
  timestampMs: 0,
  editingEvent: null,
})

const endModalOpen = ref(false)
const eventsModalOpen = ref(false)

const match = computed(() => matchStore.currentMatch)
const timerStatusLabel = computed(() => {
  if (!match.value) {
    return ''
  }

  if (match.value.status === 'ready') {
    return 'Cronômetro livre pronto para iniciar'
  }

  if (match.value.status === 'paused') {
    return 'Cronômetro pausado'
  }

  if (match.value.status === 'finished') {
    return 'Partida encerrada'
  }

  return 'Cronômetro rodando'
})

function ensureLiveState() {
  if (!match.value) {
    router.replace({ name: 'home' })
    return false
  }

  return true
}

function blockEventCreation() {
  toastStore.push({
    tone: 'warning',
    title: 'Cronômetro parado',
    description: 'Inicie ou retome a partida antes de registrar um novo evento.',
  })
}

function openGoalModal(teamId: string, event?: MatchEvent) {
  if (!ensureLiveState()) {
    return
  }

  if (!event && !matchStore.canRegisterEvents) {
    blockEventCreation()
    return
  }

  goalModalState.open = true
  goalModalState.teamId = teamId
  goalModalState.timestampMs = event?.timestampMs ?? matchStore.elapsedMs
  goalModalState.editingEvent = event ?? null
}

function openCardModal(type: MatchEventType, event?: MatchEvent) {
  if (!ensureLiveState()) {
    return
  }

  if (!event && !matchStore.canRegisterEvents) {
    blockEventCreation()
    return
  }

  cardModalState.open = true
  cardModalState.type = event?.type ?? type
  cardModalState.timestampMs = event?.timestampMs ?? matchStore.elapsedMs
  cardModalState.editingEvent = event ?? null
}

async function saveGoal(payload: Parameters<typeof matchStore.addOrUpdateEvent>[0]) {
  await matchStore.addOrUpdateEvent(payload)
  goalModalState.open = false
  goalModalState.editingEvent = null
  toastStore.push({
    tone: 'success',
    title: payload.eventId ? 'Gol atualizado' : 'Gol registrado',
  })
}

async function saveCard(payload: Parameters<typeof matchStore.addOrUpdateEvent>[0]) {
  await matchStore.addOrUpdateEvent(payload)
  cardModalState.open = false
  cardModalState.editingEvent = null
  toastStore.push({
    tone: 'success',
    title: payload.eventId ? 'Cartão atualizado' : 'Cartão registrado',
  })
}

async function handleUndo() {
  const removed = await matchStore.undoLastEvent()
  if (!removed) {
    toastStore.push({
      tone: 'info',
      title: 'Nada para desfazer',
    })
    return
  }

  toastStore.push({
    tone: 'info',
    title: 'Evento desfeito',
    description: 'Toque em reverter se quiser restaurar o lançamento.',
    action: 'restore-last-undo',
  })
}

async function handleRemoveEvent(event: MatchEvent) {
  const confirmed = window.confirm('Remover este evento da timeline?')
  if (!confirmed) {
    return
  }

  await matchStore.removeEvent(event.id)
  toastStore.push({
    tone: 'success',
    title: 'Evento removido',
  })
}

function handleEditEvent(event: MatchEvent) {
  if (event.type === 'goal') {
    openGoalModal(event.teamId, event)
    return
  }

  openCardModal(event.type, event)
}

async function endMatch() {
  const matchId = await matchStore.endMatch()
  await historyStore.refresh()
  endModalOpen.value = false
  toastStore.push({
    tone: 'success',
    title: 'Partida encerrada',
    description: 'Resumo final salvo no histórico local.',
  })
  await router.replace({ name: 'match-summary', params: { id: matchId } })
}
</script>

<template>
  <main v-if="match" class="screen-shell flex min-h-screen flex-col gap-4 pb-44">
    <header class="flex items-center justify-between gap-3">
      <BaseButton variant="ghost" size="sm" @click="router.push({ name: 'home' })">
        <ArrowLeft class="size-4" />
        Home
      </BaseButton>
      <div class="flex items-center gap-2">
        <BaseButton variant="ghost" size="sm" @click="eventsModalOpen = true">
          <List class="size-4" />
          Eventos
        </BaseButton>
        <BaseButton variant="ghost" size="sm" @click="endModalOpen = true">
          <Flag class="size-4" />
          Encerrar
        </BaseButton>
      </div>
    </header>

    <ScoreBoard
      :home-color="matchStore.homeTeam?.color ?? '#16d5ff'"
      :away-color="matchStore.awayTeam?.color ?? '#ffd64d'"
      :home-name="matchStore.homeTeam?.name ?? 'Casa'"
      :away-name="matchStore.awayTeam?.name ?? 'Fora'"
      :score-home="matchStore.score.home"
      :score-away="matchStore.score.away"
      :status-label="matchStore.statusLabel"
    />

    <BaseCard :elevated="true">
      <div class="text-center">
        <div class="inline-flex items-center gap-2 rounded-full bg-cyan-300/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.28em] text-cyan-200/90">
          <Clock3 class="size-4" />
          {{ timerStatusLabel }}
        </div>

        <div class="mt-6 font-display text-[6.5rem] leading-none tracking-[0.08em] text-white sm:text-[8rem]">
          {{ formatClock(matchStore.elapsedMs) }}
        </div>

        <p class="mt-4 text-sm text-slate-400">
          Cronômetro livre da partida. Use os botões fixos abaixo para registrar os lances.
        </p>
      </div>

      <div class="mt-6 grid grid-cols-2 gap-3">
        <BaseButton
          v-if="match.status === 'ready'"
          variant="primary"
          size="lg"
          block
          class="col-span-2"
          @click="matchStore.startMatch"
        >
          <Play class="size-5" />
          Iniciar cronômetro
        </BaseButton>

        <BaseButton
          v-else-if="match.status === 'paused'"
          variant="primary"
          size="lg"
          block
          @click="matchStore.resumeMatch"
        >
          <Play class="size-5" />
          Retomar
        </BaseButton>

        <BaseButton
          v-else-if="match.status === 'in_progress'"
          variant="warning"
          size="lg"
          block
          @click="matchStore.pauseMatch"
        >
          <Pause class="size-5" />
          Pausar
        </BaseButton>

        <div
          v-else
          class="flex min-h-14 items-center justify-center rounded-[1.15rem] bg-white/6 px-4 text-sm text-slate-300"
        >
          Tempo travado
        </div>

        <BaseButton
          v-if="match.status !== 'finished'"
          variant="secondary"
          size="lg"
          block
          :disabled="matchStore.orderedEvents.length === 0"
          @click="handleUndo"
        >
          <RotateCcw class="size-5" />
          Desfazer
        </BaseButton>
      </div>
    </BaseCard>

    <div class="flex-1" />

    <section class="fixed inset-x-0 bottom-0 z-30 mx-auto w-full max-w-3xl px-3 pb-3">
      <div class="glass-panel hairline rounded-[1.9rem] p-3 shadow-[0_-20px_70px_rgba(0,0,0,0.35)]">
        <div class="grid grid-cols-2 gap-3">
          <BaseButton
            variant="success"
            size="lg"
            block
            :disabled="!matchStore.canRegisterEvents"
            @click="openGoalModal(matchStore.homeTeam?.id ?? '')"
          >
            Gol A
          </BaseButton>
          <BaseButton
            variant="success"
            size="lg"
            block
            :disabled="!matchStore.canRegisterEvents"
            @click="openGoalModal(matchStore.awayTeam?.id ?? '')"
          >
            Gol B
          </BaseButton>
          <BaseButton
            variant="warning"
            size="lg"
            block
            :disabled="!matchStore.canRegisterEvents"
            @click="openCardModal('yellow_card')"
          >
            Cartão amarelo
          </BaseButton>
          <BaseButton
            variant="danger"
            size="lg"
            block
            :disabled="!matchStore.canRegisterEvents"
            @click="openCardModal('red_card')"
          >
            Cartão vermelho
          </BaseButton>
        </div>
        <div class="mt-3 grid grid-cols-2 gap-3 text-center text-[11px] uppercase tracking-[0.24em] text-slate-400">
          <span>{{ matchStore.homeTeam?.name ?? 'Time A' }}</span>
          <span>{{ matchStore.awayTeam?.name ?? 'Time B' }}</span>
        </div>
      </div>
    </section>

    <GoalEventModal
      :open="goalModalState.open"
      :match="match"
      :default-team-id="goalModalState.teamId"
      :timestamp-ms="goalModalState.timestampMs"
      :editing-event="goalModalState.editingEvent"
      @close="goalModalState.open = false"
      @save="saveGoal"
    />

    <CardEventModal
      :open="cardModalState.open"
      :match="match"
      :preset-type="cardModalState.type"
      :timestamp-ms="cardModalState.timestampMs"
      :editing-event="cardModalState.editingEvent"
      @close="cardModalState.open = false"
      @save="saveCard"
    />

    <BaseModal
      :open="eventsModalOpen"
      title="Eventos da partida"
      description="Timeline fora da tela principal para manter a arbitragem mais limpa."
      @close="eventsModalOpen = false"
    >
      <EventsTimeline
        :events="matchStore.orderedEvents"
        :match="match"
        @edit="handleEditEvent"
        @remove="handleRemoveEvent"
      />
    </BaseModal>

    <ConfirmEndMatchModal :open="endModalOpen" @close="endModalOpen = false" @confirm="endMatch" />
  </main>
</template>
