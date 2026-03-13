<script setup lang="ts">
import { PencilLine, Trash2 } from 'lucide-vue-next'

import BaseButton from '@/components/ui/BaseButton.vue'
import type { MatchEvent, MatchRecord } from '@/domain/types/match'
import {
  describeEvent,
  getEventBadge,
  getEventTone,
  getTeamById,
  makeEventTimeLabel,
} from '@/domain/utils/match'

const props = defineProps<{
  match: MatchRecord
  event: MatchEvent
}>()

const emit = defineEmits<{
  edit: [event: MatchEvent]
  remove: [event: MatchEvent]
}>()

const team = getTeamById(props.match, props.event.teamId)
</script>

<template>
  <article class="rounded-[1.3rem] border border-white/8 bg-white/4 p-4">
    <div class="flex items-start justify-between gap-3">
      <div class="flex min-w-0 gap-3">
        <div
          class="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/6 text-xs font-bold tracking-[0.16em]"
          :class="getEventTone(event.type)"
        >
          {{ getEventBadge(event.type) }}
        </div>

        <div class="min-w-0">
          <p class="text-sm font-semibold text-white">{{ describeEvent(match, event) }}</p>
          <div class="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
            <span>{{ makeEventTimeLabel(event) }}</span>
            <span>{{ team?.name ?? 'Time' }}</span>
          </div>
        </div>
      </div>

      <div class="flex shrink-0 gap-2">
        <BaseButton variant="ghost" size="sm" @click="emit('edit', event)">
          <PencilLine class="size-4" />
        </BaseButton>
        <BaseButton variant="ghost" size="sm" @click="emit('remove', event)">
          <Trash2 class="size-4" />
        </BaseButton>
      </div>
    </div>
  </article>
</template>
