<script setup lang="ts">
import BaseCard from '@/components/ui/BaseCard.vue'
import type { MatchEvent, MatchRecord } from '@/domain/types/match'
import EventTimelineItem from './EventTimelineItem.vue'

defineProps<{
  match: MatchRecord
  events: MatchEvent[]
}>()

const emit = defineEmits<{
  edit: [event: MatchEvent]
  remove: [event: MatchEvent]
}>()
</script>

<template>
  <BaseCard>
    <div class="flex items-center justify-between gap-3">
      <div>
        <p class="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">Timeline</p>
        <h3 class="mt-2 text-lg font-semibold text-white">Eventos da partida</h3>
      </div>
      <span class="rounded-full bg-white/6 px-3 py-1 text-sm text-slate-300">{{ events.length }}</span>
    </div>

    <div v-if="events.length" class="mt-4 space-y-3">
      <EventTimelineItem
        v-for="event in events"
        :key="event.id"
        :event="event"
        :match="match"
        @edit="emit('edit', $event)"
        @remove="emit('remove', $event)"
      />
    </div>

    <div
      v-else
      class="mt-4 rounded-[1.35rem] border border-dashed border-white/10 bg-white/3 px-4 py-8 text-center text-sm leading-6 text-slate-400"
    >
      Nenhum evento lançado ainda. Inicie o jogo e use os botões rápidos para registrar gols e cartões.
    </div>
  </BaseCard>
</template>
