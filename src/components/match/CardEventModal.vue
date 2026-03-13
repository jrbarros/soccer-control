<script setup lang="ts">
import { computed, reactive, watch } from 'vue'

import BaseButton from '@/components/ui/BaseButton.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import type { EventDraftInput, MatchEvent, MatchEventType, MatchRecord } from '@/domain/types/match'
import { makeEventTimeLabel } from '@/domain/utils/match'
import { formatClock } from '@/domain/utils/time'

const props = withDefaults(
  defineProps<{
    open: boolean
    match: MatchRecord | null
    presetType: MatchEventType
    timestampMs: number
    editingEvent?: MatchEvent | null
  }>(),
  {
    editingEvent: null,
  },
)

const emit = defineEmits<{
  close: []
  save: [payload: EventDraftInput]
}>()

const form = reactive({
  type: 'yellow_card' as MatchEventType,
  teamId: '',
  playerId: 'none',
  note: '',
})

const availablePlayers = computed(() =>
  props.match?.players.filter((player) => player.teamId === form.teamId) ?? [],
)

const displayTime = computed(() =>
  props.editingEvent ? makeEventTimeLabel(props.editingEvent) : formatClock(props.timestampMs),
)

function syncForm() {
  form.type = props.editingEvent?.type ?? props.presetType
  form.teamId = props.editingEvent?.teamId ?? props.match?.teams[0]?.id ?? ''
  form.playerId = props.editingEvent?.playerId ?? 'none'
  form.note = props.editingEvent?.note ?? ''
}

watch(
  () => [props.open, props.match, props.presetType, props.editingEvent],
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
    type: form.type,
    teamId: form.teamId,
    playerId: form.playerId === 'none' ? null : form.playerId,
    note: form.note.trim(),
    timestampMs: props.editingEvent?.timestampMs ?? props.timestampMs,
  })
}
</script>

<template>
  <BaseModal
    :open="open"
    :title="editingEvent ? 'Editar cartão' : 'Registrar cartão'"
    description="Selecione o cartão, o time e o jogador do lance."
    @close="emit('close')"
  >
    <form class="space-y-4" @submit.prevent="handleSubmit">
      <div class="rounded-[1.25rem] bg-white/5 px-4 py-3 text-sm text-slate-300">
        Tempo capturado: <span class="font-semibold text-white">{{ displayTime }}</span>
      </div>

      <div>
        <p class="mb-2 text-sm font-medium text-slate-300">Tipo de cartão</p>
        <div class="grid grid-cols-2 gap-2">
          <button
            type="button"
            class="rounded-[1.1rem] border px-4 py-3 text-sm font-semibold transition"
            :class="form.type === 'yellow_card' ? 'border-amber-300 bg-amber-300/14 text-white' : 'border-white/10 bg-white/4 text-slate-300'"
            @click="form.type = 'yellow_card'"
          >
            Amarelo
          </button>
          <button
            type="button"
            class="rounded-[1.1rem] border px-4 py-3 text-sm font-semibold transition"
            :class="form.type === 'red_card' ? 'border-rose-300 bg-rose-300/14 text-white' : 'border-white/10 bg-white/4 text-slate-300'"
            @click="form.type = 'red_card'"
          >
            Vermelho
          </button>
        </div>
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
            :class="form.playerId === 'none' ? 'border-cyan-300 bg-cyan-300/14 text-white' : 'border-white/10 bg-white/4 text-slate-300'"
            @click="form.playerId = 'none'"
          >
            Sem identificação
          </button>
          <button
            v-for="player in availablePlayers"
            :key="player.id"
            type="button"
            class="rounded-full border px-3 py-2 text-sm transition"
            :class="form.playerId === player.id ? 'border-cyan-300 bg-cyan-300/14 text-white' : 'border-white/10 bg-white/4 text-slate-300'"
            @click="form.playerId = player.id"
          >
            {{ player.number ? `#${player.number} ` : '' }}{{ player.name }}
          </button>
        </div>
      </div>

      <label class="block">
        <span class="mb-2 block text-sm font-medium text-slate-300">Observação opcional</span>
        <input
          v-model="form.note"
          class="field-shell w-full bg-transparent text-white outline-none"
          placeholder="Ex.: reclamação, falta dura, cera"
        />
      </label>

      <div class="flex gap-3 pt-2">
        <BaseButton variant="ghost" size="lg" block @click="emit('close')">Cancelar</BaseButton>
        <BaseButton variant="primary" size="lg" block :disabled="!form.teamId" type="submit">
          {{ editingEvent ? 'Salvar cartão' : 'Confirmar cartão' }}
        </BaseButton>
      </div>
    </form>
  </BaseModal>
</template>
