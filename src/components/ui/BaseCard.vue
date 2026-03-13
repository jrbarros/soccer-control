<script setup lang="ts">
withDefaults(
  defineProps<{
    padded?: boolean
    elevated?: boolean
  }>(),
  {
    padded: true,
    elevated: false,
  },
)
</script>

<template>
  <section
    class="glass-panel hairline rounded-[1.75rem]"
    :class="[
      padded ? 'p-5 sm:p-6' : '',
      elevated ? 'shadow-[0_20px_80px_rgba(0,0,0,0.32)]' : '',
    ]"
  >
    <slot />
  </section>
</template>
