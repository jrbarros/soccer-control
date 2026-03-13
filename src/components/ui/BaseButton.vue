<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    type?: 'button' | 'submit' | 'reset'
    variant?: 'primary' | 'secondary' | 'ghost' | 'success' | 'warning' | 'danger'
    size?: 'sm' | 'md' | 'lg'
    block?: boolean
    disabled?: boolean
  }>(),
  {
    type: 'button',
    variant: 'primary',
    size: 'md',
    block: false,
    disabled: false,
  },
)

const classes = computed(() => {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-[1.15rem] font-semibold tracking-[-0.02em] transition duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/80 disabled:cursor-not-allowed disabled:opacity-45'
  const widths = props.block ? 'w-full' : ''
  const sizes = {
    sm: 'min-h-11 px-4 text-sm',
    md: 'min-h-13 px-5 text-sm',
    lg: 'min-h-14 px-6 text-base',
  }
  const variants = {
    primary:
      'bg-[linear-gradient(135deg,_#16d5ff_0%,_#0891b2_100%)] text-slate-950 shadow-[0_12px_30px_rgba(22,213,255,0.28)] hover:brightness-105',
    secondary:
      'bg-white/8 text-white ring-1 ring-white/10 hover:bg-white/12',
    ghost:
      'bg-transparent text-slate-300 ring-1 ring-white/10 hover:bg-white/6',
    success:
      'bg-[linear-gradient(135deg,_#38ef7d_0%,_#1ca25c_100%)] text-slate-950 shadow-[0_12px_30px_rgba(56,239,125,0.25)] hover:brightness-105',
    warning:
      'bg-[linear-gradient(135deg,_#ffd64d_0%,_#ff9f43_100%)] text-slate-950 shadow-[0_12px_30px_rgba(255,159,67,0.24)] hover:brightness-105',
    danger:
      'bg-[linear-gradient(135deg,_#ff6b7a_0%,_#ff4d61_100%)] text-white shadow-[0_12px_30px_rgba(255,77,97,0.24)] hover:brightness-105',
  }

  return [base, widths, sizes[props.size], variants[props.variant]].join(' ')
})
</script>

<template>
  <button :type="type" :class="classes" :disabled="disabled">
    <slot />
  </button>
</template>
