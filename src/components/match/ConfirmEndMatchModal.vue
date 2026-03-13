<script setup lang="ts">
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseModal from '@/components/ui/BaseModal.vue'

defineProps<{
  open: boolean
}>()

const emit = defineEmits<{
  close: []
  confirm: []
}>()
</script>

<template>
  <BaseModal
    :open="open"
    title="Encerrar partida"
    description="O cronômetro será travado e a partida irá para o histórico local."
    @close="emit('close')"
  >
    <div class="space-y-5">
      <div class="rounded-[1.2rem] bg-amber-400/10 px-4 py-4 text-sm leading-6 text-amber-50">
        Depois de encerrar, novos lançamentos ficam bloqueados neste fluxo do MVP.
      </div>

      <div class="flex gap-3">
        <BaseButton variant="ghost" size="lg" block @click="emit('close')">Voltar</BaseButton>
        <BaseButton variant="danger" size="lg" block @click="emit('confirm')">Encerrar agora</BaseButton>
      </div>
    </div>
  </BaseModal>
</template>
