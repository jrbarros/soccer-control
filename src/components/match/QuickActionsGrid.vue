<script setup lang="ts">
import { Goal, Shield, ShieldAlert, Undo2 } from 'lucide-vue-next'

import BaseButton from '@/components/ui/BaseButton.vue'
import BaseCard from '@/components/ui/BaseCard.vue'

defineProps<{
  homeLabel: string
  awayLabel: string
  disabled?: boolean
  canUndo: boolean
}>()

const emit = defineEmits<{
  goalHome: []
  goalAway: []
  yellow: []
  red: []
  undo: []
}>()
</script>

<template>
  <BaseCard>
    <div class="grid grid-cols-2 gap-3">
      <BaseButton variant="success" size="lg" block :disabled="disabled" @click="emit('goalHome')">
        <Goal class="size-5" />
        Gol {{ homeLabel }}
      </BaseButton>

      <BaseButton variant="success" size="lg" block :disabled="disabled" @click="emit('goalAway')">
        <Goal class="size-5" />
        Gol {{ awayLabel }}
      </BaseButton>

      <BaseButton variant="warning" size="lg" block :disabled="disabled" @click="emit('yellow')">
        <Shield class="size-5" />
        Amarelo
      </BaseButton>

      <BaseButton variant="danger" size="lg" block :disabled="disabled" @click="emit('red')">
        <ShieldAlert class="size-5" />
        Vermelho
      </BaseButton>
    </div>

    <BaseButton
      variant="secondary"
      size="lg"
      block
      class="mt-3"
      :disabled="!canUndo"
      @click="emit('undo')"
    >
      <Undo2 class="size-5" />
      Desfazer último evento
    </BaseButton>
  </BaseCard>
</template>
