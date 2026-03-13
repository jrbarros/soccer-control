import type { MatchRecord } from '@/domain/types/match'
import { db } from '@/infrastructure/storage/db'

const CURRENT_MATCH_KEY = 'current-match'

export async function saveCurrentMatch(match: MatchRecord | null) {
  if (!match) {
    await db.keyValue.delete(CURRENT_MATCH_KEY)
    return
  }

  await db.keyValue.put({
    key: CURRENT_MATCH_KEY,
    value: match,
  })
}

export async function loadCurrentMatch() {
  const entry = await db.keyValue.get(CURRENT_MATCH_KEY)
  return entry?.value ?? null
}

export async function saveFinishedMatch(match: MatchRecord) {
  await db.matches.put(match)
}

export async function listFinishedMatches() {
  return db.matches.orderBy('updatedAt').reverse().toArray()
}

export async function getFinishedMatch(matchId: string) {
  return db.matches.get(matchId)
}

export async function deleteFinishedMatch(matchId: string) {
  await db.matches.delete(matchId)
}
