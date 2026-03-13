<script setup lang="ts">
import BaseCard from '@/components/ui/BaseCard.vue'

defineProps<{
  homeName: string
  awayName: string
  scoreHome: number
  scoreAway: number
  statusLabel: string
  homeColor: string
  awayColor: string
}>()
</script>

<template>
  <BaseCard :elevated="true">
    <div class="flex items-center justify-between gap-4">
      <div class="min-w-0 flex-1">
        <div class="mb-3 inline-flex items-center gap-2 rounded-full bg-white/6 px-3 py-1 text-[11px] uppercase tracking-[0.26em] text-slate-300">
          <span class="size-2 rounded-full" :style="{ backgroundColor: homeColor }" />
          Casa
        </div>
        <p class="truncate text-base font-semibold text-white sm:text-lg">{{ homeName }}</p>
      </div>

      <div class="text-center">
        <div class="font-display text-6xl leading-none tracking-[0.02em] text-white sm:text-7xl">
          {{ scoreHome }}<span class="mx-2 text-slate-500">x</span>{{ scoreAway }}
        </div>
        <p class="mt-2 text-xs font-medium uppercase tracking-[0.32em] text-cyan-300/85">
          {{ statusLabel }}
        </p>
      </div>

      <div class="min-w-0 flex-1 text-right">
        <div class="mb-3 inline-flex items-center gap-2 rounded-full bg-white/6 px-3 py-1 text-[11px] uppercase tracking-[0.26em] text-slate-300">
          <span class="size-2 rounded-full" :style="{ backgroundColor: awayColor }" />
          Fora
        </div>
        <p class="truncate text-base font-semibold text-white sm:text-lg">{{ awayName }}</p>
      </div>
    </div>
  </BaseCard>
</template>
