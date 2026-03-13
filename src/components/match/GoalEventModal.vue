<script setup lang="ts">
import { computed, reactive, watch } from 'vue'

import BaseButton from '@/components/ui/BaseButton.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import type { EventDraftInput, MatchEvent, MatchRecord } from '@/domain/types/match'
import { makeEventTimeLabel } from '@/domain/utils/match'
import { formatClock } from '@/domain/utils/time'

const props = withDefaults(
  defineProps<{
    open: boolean
    match: MatchRecord | null
    defaultTeamId?: string | null
    timestampMs: number
    editingEvent?: MatchEvent | null
  }>(),
  {
    defaultTeamId: null,
    editingEvent: null,
  },
)

const emit = defineEmits<{
  close: []
  save: [payload: EventDraftInput]
}>()

const noteOptions = ['Sem observação', 'Contra', 'Pênalti', 'Falta', 'Sem identificação']

const form = reactive({
  teamId: '',
  playerId: 'none',
  note: 'Sem observação',
})

const availablePlayers = computed(() =>
  props.match?.players.filter((player) => player.teamId === form.teamId) ?? [],
)

const displayTime = computed(() =>
  props.editingEvent ? makeEventTimeLabel(props.editingEvent) : formatClock(props.timestampMs),
)

function syncForm() {
  if (!props.match) {
    return
  }

  form.teamId = props.editingEvent?.teamId ?? props.defaultTeamId ?? props.match.teams[0]?.id ?? ''
  form.playerId = props.editingEvent?.playerId ?? 'none'
  form.note = props.editingEvent?.note || 'Sem observação'
}

watch(
  () => [props.open, props.match, props.defaultTeamId, props.editingEvent],
  () => {
    if (props.open) {
      syncForm()
    }
  },
  { immediate: true },
)

function handleSubmit() {
  emit('save', {
    eventId: props.editingEvent?.id,
    type: 'goal',
    teamId: form.teamId,
    playerId: form.playerId === 'none' ? null : form.playerId,
    note: form.note === 'Sem observação' ? '' : form.note,
    timestampMs: props.editingEvent?.timestampMs ?? props.timestampMs,
  })
}
</script>

<template>
  <BaseModal
    :open="open"
    :title="editingEvent ? 'Editar gol' : 'Registrar gol'"
    description="Escolha o time, defina o jogador se houver e confirme o lance."
    @close="emit('close')"
  >
    <form class="space-y-4" @submit.prevent="handleSubmit">
      <div class="rounded-[1.25rem] bg-white/5 px-4 py-3 text-sm text-slate-300">
        Tempo capturado: <span class="font-semibold text-white">{{ displayTime }}</span>
      </div>

      <div>
        <p class="mb-2 text-sm font-medium text-slate-300">Time</p>
        <div class="grid grid-cols-2 gap-2">
          <button
            v-for="team in match?.teams ?? []"
            :key="team.id"
            type="button"
            class="rounded-[1.1rem] border px-4 py-3 text-sm font-semibold transition"
            :class="form.teamId === team.id ? 'border-cyan-300 bg-cyan-300/14 text-white' : 'border-white/10 bg-white/4 text-slate-300'"
            @click="form.teamId = team.id"
          >
            {{ team.name }}
          </button>
        </div>
      </div>

      <div>
        <p class="mb-2 text-sm font-medium text-slate-300">Jogador</p>
        <div class="flex flex-wrap gap-2">
          <button
            type="button"
            class="rounded-full border px-3 py-2 text-sm transition"
            :class="form.playerId === 'none' ? 'border-emerald-300 bg-emerald-300/14 text-white' : 'border-white/10 bg-white/4 text-slate-300'"
            @click="form.playerId = 'none'"
          >
            Sem jogador
          </button>
          <button
            v-for="player in availablePlayers"
            :key="player.id"
            type="button"
            class="rounded-full border px-3 py-2 text-sm transition"
            :class="form.playerId === player.id ? 'border-emerald-300 bg-emerald-300/14 text-white' : 'border-white/10 bg-white/4 text-slate-300'"
            @click="form.playerId = player.id"
          >
            {{ player.number ? `#${player.number} ` : '' }}{{ player.name }}
          </button>
        </div>
      </div>

      <label class="block">
        <span class="mb-2 block text-sm font-medium text-slate-300">Observação</span>
        <select v-model="form.note" class="field-shell w-full bg-transparent text-white outline-none">
          <option v-for="note in noteOptions" :key="note" :value="note" class="bg-slate-900 text-white">
            {{ note }}
          </option>
        </select>
      </label>

      <div class="flex gap-3 pt-2">
        <BaseButton variant="ghost" size="lg" block @click="emit('close')">Cancelar</BaseButton>
        <BaseButton variant="success" size="lg" block :disabled="!form.teamId" type="submit">
          {{ editingEvent ? 'Salvar gol' : 'Confirmar gol' }}
        </BaseButton>
      </div>
    </form>
  </BaseModal>
</template>
