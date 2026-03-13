import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

import {
  deleteFinishedMatch,
  getFinishedMatch,
  listFinishedMatches,
  saveFinishedMatch,
} from '@/app/services/match-persistence'
import type { MatchRecord } from '@/domain/types/match'

export const useHistoryStore = defineStore('history', () => {
  const matches = ref<MatchRecord[]>([])
  const hydrated = ref(false)

  const count = computed(() => matches.value.length)

  async function hydrate() {
    matches.value = await listFinishedMatches()
    hydrated.value = true
  }

  async function refresh() {
    matches.value = await listFinishedMatches()
  }

  async function upsert(match: MatchRecord) {
    await saveFinishedMatch(match)
    await refresh()
  }

  async function remove(matchId: string) {
    await deleteFinishedMatch(matchId)
    matches.value = matches.value.filter((match) => match.id !== matchId)
  }

  async function getById(matchId: string) {
    return matches.value.find((match) => match.id === matchId) ?? (await getFinishedMatch(matchId)) ?? null
  }

  return {
    count,
    getById,
    hydrate,
    hydrated,
    matches,
    refresh,
    remove,
    upsert,
  }
})
