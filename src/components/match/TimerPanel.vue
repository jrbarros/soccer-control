<script setup lang="ts">
import { Pause, Play, Square } from 'lucide-vue-next'
import { computed } from 'vue'

import BaseButton from '@/components/ui/BaseButton.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import { formatClock } from '@/domain/utils/time'

const props = defineProps<{
  elapsedMs: number
  durationMinutes: number
  status: 'ready' | 'in_progress' | 'paused' | 'finished'
  periodLabel: string
}>()

const emit = defineEmits<{
  start: []
  pause: []
  resume: []
  end: []
}>()

const progress = computed(() =>
  Math.min(100, Math.round((props.elapsedMs / (props.durationMinutes * 60 * 1000)) * 100)),
)
</script>

<template>
  <BaseCard>
    <div class="text-center">
      <p class="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">{{ periodLabel }}</p>
      <div class="mt-3 font-display text-7xl leading-none tracking-[0.08em] text-white sm:text-[5.5rem]">
        {{ formatClock(elapsedMs) }}
      </div>
      <p class="mt-3 text-sm text-slate-300">
        {{ durationMinutes }} min planejados • {{ progress }}% percorrido
      </p>
    </div>

    <div class="mt-5 h-2 overflow-hidden rounded-full bg-white/6">
      <div
        class="h-full rounded-full bg-[linear-gradient(90deg,_#16d5ff_0%,_#38ef7d_100%)] transition-[width] duration-300"
        :style="{ width: `${progress}%` }"
      />
    </div>

    <div class="mt-5 grid grid-cols-2 gap-3">
      <BaseButton
        v-if="status === 'ready'"
        variant="primary"
        size="lg"
        block
        @click="emit('start')"
      >
        <Play class="size-5" />
        Iniciar
      </BaseButton>

      <BaseButton
        v-else-if="status === 'paused'"
        variant="primary"
        size="lg"
        block
        @click="emit('resume')"
      >
        <Play class="size-5" />
        Retomar
      </BaseButton>

      <BaseButton
        v-else-if="status === 'in_progress'"
        variant="warning"
        size="lg"
        block
        @click="emit('pause')"
      >
        <Pause class="size-5" />
        Pausar
      </BaseButton>

      <div v-else class="col-span-2 rounded-[1.15rem] bg-white/6 px-4 py-4 text-sm text-slate-300">
        Partida encerrada
      </div>

      <BaseButton
        v-if="status !== 'finished'"
        variant="danger"
        size="lg"
        block
        :class="[status === 'ready' ? 'col-span-2' : '']"
        @click="emit('end')"
      >
        <Square class="size-5" />
        Encerrar
      </BaseButton>
    </div>
  </BaseCard>
</template>
