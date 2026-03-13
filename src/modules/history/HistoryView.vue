<script setup lang="ts">
import { ArrowLeft, Search, Trash2 } from 'lucide-vue-next'
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'

import { useHistoryStore } from '@/app/stores/history'
import { useToastStore } from '@/app/stores/toast'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import { deriveMatchScore } from '@/domain/utils/match'
import { formatClock, formatDateLabel } from '@/domain/utils/time'

const router = useRouter()
const historyStore = useHistoryStore()
const toastStore = useToastStore()

const search = ref('')

const filteredMatches = computed(() => {
  const query = search.value.trim().toLowerCase()

  if (!query) {
    return historyStore.matches
  }

  return historyStore.matches.filter((match) =>
    match.teams.some((team) => team.name.toLowerCase().includes(query)),
  )
})

async function removeMatch(matchId: string) {
  const confirmed = window.confirm('Excluir esta partida do histórico local?')
  if (!confirmed) {
    return
  }

  await historyStore.remove(matchId)
  toastStore.push({
    tone: 'success',
    title: 'Partida excluída',
  })
}
</script>

<template>
  <main class="screen-shell space-y-5">
    <header class="flex items-center justify-between gap-3">
      <BaseButton variant="ghost" size="sm" @click="router.push({ name: 'home' })">
        <ArrowLeft class="size-4" />
        Home
      </BaseButton>
      <p class="text-xs uppercase tracking-[0.3em] text-slate-400">Histórico</p>
    </header>

    <section>
      <h1 class="font-display text-5xl uppercase leading-none tracking-[0.05em] text-white">
        Partidas salvas
      </h1>
      <p class="mt-3 text-sm leading-6 text-slate-400">
        Consulte resumos anteriores, valide o placar final ou apague partidas locais que não precisa mais.
      </p>
    </section>

    <label class="field-shell flex items-center gap-3">
      <Search class="size-4 text-slate-400" />
      <input
        v-model="search"
        class="w-full bg-transparent text-white outline-none"
        placeholder="Buscar por nome do time"
      />
    </label>

    <section v-if="filteredMatches.length" class="space-y-3">
      <BaseCard v-for="match in filteredMatches" :key="match.id">
        <div class="flex items-start justify-between gap-4">
          <div class="min-w-0">
            <p class="text-xs uppercase tracking-[0.25em] text-slate-400">{{ formatDateLabel(match.updatedAt) }}</p>
            <h2 class="mt-2 text-lg font-semibold text-white">
              {{ match.teams[0]?.name }} {{ deriveMatchScore(match).home }} x {{ deriveMatchScore(match).away }} {{ match.teams[1]?.name }}
            </h2>
            <div class="mt-3 flex flex-wrap gap-2 text-xs text-slate-400">
              <span class="rounded-full bg-white/6 px-3 py-1">{{ formatClock(match.timer.elapsedMs) }}</span>
              <span class="rounded-full bg-white/6 px-3 py-1">{{ match.events.length }} eventos</span>
            </div>
          </div>

          <div class="flex gap-2">
            <BaseButton
              variant="ghost"
              size="sm"
              @click="router.push({ name: 'match-summary', params: { id: match.id } })"
            >
              Ver
            </BaseButton>
            <BaseButton variant="ghost" size="sm" @click="removeMatch(match.id)">
              <Trash2 class="size-4" />
            </BaseButton>
          </div>
        </div>
      </BaseCard>
    </section>

    <EmptyState
      v-else
      eyebrow="Nada salvo"
      title="Seu histórico ainda está vazio"
      description="Finalize a primeira partida para começar a montar o histórico local."
    >
      <BaseButton variant="primary" size="md" @click="router.push({ name: 'match-setup' })">
        Criar partida
      </BaseButton>
    </EmptyState>
  </main>
</template>
