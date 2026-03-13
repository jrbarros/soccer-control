<script setup lang="ts">
import { CheckCircle2, Info, RotateCcw, TriangleAlert, XCircle } from 'lucide-vue-next'

import { useMatchStore } from '@/app/stores/match'
import { useToastStore } from '@/app/stores/toast'
import BaseButton from '@/components/ui/BaseButton.vue'

const toastStore = useToastStore()
const matchStore = useMatchStore()

const toneIcon = {
  success: CheckCircle2,
  warning: TriangleAlert,
  danger: XCircle,
  info: Info,
}

const toneClasses = {
  success: 'border-emerald-400/25 bg-emerald-400/10 text-emerald-100',
  warning: 'border-amber-400/25 bg-amber-400/10 text-amber-50',
  danger: 'border-rose-400/25 bg-rose-400/10 text-rose-50',
  info: 'border-cyan-400/25 bg-cyan-400/10 text-cyan-50',
}

async function handleAction(action?: 'restore-last-undo') {
  if (action === 'restore-last-undo') {
    await matchStore.restoreLastUndoneEvent()
  }
}
</script>

<template>
  <div class="pointer-events-none fixed inset-x-0 top-3 z-[60] mx-auto flex w-full max-w-md flex-col gap-3 px-3">
    <TransitionGroup
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="translate-y-2 opacity-0"
      enter-to-class="translate-y-0 opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="translate-y-0 opacity-100"
      leave-to-class="translate-y-2 opacity-0"
      tag="div"
      class="space-y-3"
    >
      <article
        v-for="toast in toastStore.toasts"
        :key="toast.id"
        class="pointer-events-auto rounded-[1.35rem] border px-4 py-4 shadow-[0_18px_60px_rgba(0,0,0,0.28)] backdrop-blur-xl"
        :class="toneClasses[toast.tone]"
      >
        <div class="flex gap-3">
          <component :is="toneIcon[toast.tone]" class="mt-0.5 size-5 shrink-0" />
          <div class="min-w-0 flex-1">
            <p class="text-sm font-semibold">{{ toast.title }}</p>
            <p v-if="toast.description" class="mt-1 text-xs leading-5 text-white/75">
              {{ toast.description }}
            </p>
          </div>
        </div>

        <div v-if="toast.action" class="mt-3 flex justify-end">
          <BaseButton
            variant="ghost"
            size="sm"
            class="!min-h-10 !px-3 !text-white"
            @click="handleAction(toast.action)"
          >
            <RotateCcw class="size-4" />
            Reverter
          </BaseButton>
        </div>
      </article>
    </TransitionGroup>
  </div>
</template>
