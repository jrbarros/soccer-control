<script setup lang="ts">
import { onBeforeUnmount, watch } from 'vue'
import { X } from 'lucide-vue-next'

const props = withDefaults(
  defineProps<{
    open: boolean
    title: string
    description?: string
  }>(),
  {
    description: '',
  },
)

const emit = defineEmits<{
  close: []
}>()

watch(
  () => props.open,
  (open) => {
    document.body.style.overflow = open ? 'hidden' : ''
  },
)

onBeforeUnmount(() => {
  document.body.style.overflow = ''
})
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="translate-y-4 opacity-0"
      enter-to-class="translate-y-0 opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="translate-y-0 opacity-100"
      leave-to-class="translate-y-4 opacity-0"
    >
      <div
        v-if="open"
        class="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/72 p-3 backdrop-blur-sm sm:items-center sm:p-6"
      >
        <div class="w-full max-w-lg overflow-hidden rounded-[1.85rem] border border-white/10 bg-[linear-gradient(180deg,_rgba(16,29,52,0.98),_rgba(6,12,24,0.98))] shadow-[0_30px_90px_rgba(0,0,0,0.45)]">
          <header class="flex items-start justify-between gap-4 border-b border-white/8 px-5 py-4 sm:px-6">
            <div>
              <h2 class="text-lg font-semibold text-white sm:text-xl">{{ title }}</h2>
              <p v-if="description" class="mt-1 text-sm text-slate-400">
                {{ description }}
              </p>
            </div>

            <button
              type="button"
              class="inline-flex size-10 items-center justify-center rounded-full bg-white/6 text-slate-200 transition hover:bg-white/10"
              @click="emit('close')"
            >
              <X class="size-5" />
            </button>
          </header>

          <div class="max-h-[78vh] overflow-y-auto px-5 py-5 sm:px-6">
            <slot />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
