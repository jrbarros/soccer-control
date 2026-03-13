<script setup lang="ts">
defineProps<{
  eyebrow: string
  title: string
  description: string
}>()
</script>

<template>
  <div class="glass-panel hairline rounded-[1.75rem] px-5 py-8 text-center sm:px-8">
    <p class="text-xs font-semibold uppercase tracking-[0.35em] text-cyan-300/80">{{ eyebrow }}</p>
    <h3 class="mt-3 text-xl font-semibold text-white">{{ title }}</h3>
    <p class="mt-3 text-sm leading-6 text-slate-400">{{ description }}</p>
    <div class="mt-5">
      <slot />
    </div>
  </div>
</template>
