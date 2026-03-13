import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

import { loadCurrentMatch, saveCurrentMatch, saveFinishedMatch } from '@/app/services/match-persistence'
import type { CreateMatchInput, EventDraftInput, MatchEvent, MatchRecord } from '@/domain/types/match'
import {
  TEAM_COLOR_OPTIONS,
  buildEventTime,
  deriveMatchScore,
  getMatchElapsedMs,
  getPlayersByTeam,
  getStatusTitle,
  getTeamBySide,
  sortMatchEvents,
  teamHasPlayers,
} from '@/domain/utils/match'
import { nanoid } from 'nanoid'

function vibrate(pattern: number | number[]) {
  if ('vibrate' in navigator) {
    navigator.vibrate(pattern)
  }
}

export const useMatchStore = defineStore('match', () => {
  const currentMatch = ref<MatchRecord | null>(null)
  const hydrated = ref(false)
  const nowMs = ref(Date.now())
  const lastUndoneEvent = ref<MatchEvent | null>(null)

  let ticker: number | null = null

  const orderedEvents = computed(() => sortMatchEvents(currentMatch.value?.events ?? []))
  const score = computed(() =>
    currentMatch.value ? deriveMatchScore(currentMatch.value) : { home: 0, away: 0 },
  )
  const elapsedMs = computed(() =>
    currentMatch.value ? getMatchElapsedMs(currentMatch.value, nowMs.value) : 0,
  )
  const homeTeam = computed(() =>
    currentMatch.value ? getTeamBySide(currentMatch.value, 'home') : null,
  )
  const awayTeam = computed(() =>
    currentMatch.value ? getTeamBySide(currentMatch.value, 'away') : null,
  )
  const canRegisterEvents = computed(() => currentMatch.value?.status === 'in_progress')
  const statusLabel = computed(() =>
    currentMatch.value ? getStatusTitle(currentMatch.value.status) : '',
  )
  const hasCurrentMatch = computed(() => Boolean(currentMatch.value))

  function tick() {
    nowMs.value = Date.now()
  }

  function startTicker() {
    tick()
    if (ticker !== null) {
      return
    }

    ticker = window.setInterval(tick, 250)
  }

  function stopTicker() {
    if (ticker !== null) {
      window.clearInterval(ticker)
      ticker = null
    }
  }

  async function persist() {
    await saveCurrentMatch(currentMatch.value)
  }

  function touchMatch() {
    if (!currentMatch.value) {
      return
    }

    currentMatch.value.updatedAt = new Date().toISOString()
  }

  function ensureMatch() {
    if (!currentMatch.value) {
      throw new Error('Nenhuma partida ativa')
    }

    return currentMatch.value
  }

  function nextEventOrder() {
    return Math.max(0, ...((currentMatch.value?.events ?? []).map((event) => event.order))) + 1
  }

  function makePlayers(matchId: string, teamId: string, players: Array<{ name: string; number?: string }>) {
    if (!teamHasPlayers(players)) {
      return []
    }

    return players
      .filter((player) => player.name.trim().length > 0)
      .map((player) => ({
        id: nanoid(10),
        matchId,
        teamId,
        name: player.name.trim(),
        number: player.number?.trim() ?? '',
        active: true,
      }))
  }

  async function hydrate() {
    currentMatch.value = await loadCurrentMatch()
    hydrated.value = true
    tick()

    if (currentMatch.value?.status === 'in_progress') {
      startTicker()
      return
    }

    stopTicker()
  }

  async function createMatch(input: CreateMatchInput) {
    const now = new Date().toISOString()
    const matchId = nanoid(12)
    const teams = input.teams.map((team, index) => ({
      id: nanoid(10),
      matchId,
      side: team.side,
      name: team.name.trim(),
      color: team.color || TEAM_COLOR_OPTIONS[index % TEAM_COLOR_OPTIONS.length] || '#16d5ff',
    }))
    const players = input.teams.flatMap((team) => {
      const teamRecord = teams.find((candidate) => candidate.side === team.side)
      return makePlayers(matchId, teamRecord?.id ?? '', team.players)
    })

    currentMatch.value = {
      id: matchId,
      createdAt: now,
      updatedAt: now,
      endedAt: null,
      status: 'ready',
      durationMinutes: input.durationMinutes,
      currentPeriod: 1,
      totalPeriods: input.totalPeriods,
      refereeName: input.refereeName.trim(),
      location: input.location.trim(),
      timer: {
        elapsedMs: 0,
        lastResumedAt: null,
        startedAt: null,
        endedAt: null,
      },
      teams,
      players,
      events: [],
    }

    lastUndoneEvent.value = null
    stopTicker()
    tick()
    await persist()
    return currentMatch.value
  }

  async function startMatch() {
    const match = ensureMatch()
    if (match.status === 'finished' || match.status === 'in_progress') {
      return
    }

    const now = new Date().toISOString()
    if (!match.timer.startedAt) {
      match.timer.startedAt = now
    }

    match.timer.lastResumedAt = now
    match.status = 'in_progress'
    touchMatch()
    startTicker()
    await persist()
  }

  async function pauseMatch() {
    const match = ensureMatch()
    if (match.status !== 'in_progress') {
      return
    }

    match.timer.elapsedMs = getMatchElapsedMs(match, Date.now())
    match.timer.lastResumedAt = null
    match.status = 'paused'
    touchMatch()
    stopTicker()
    await persist()
  }

  async function resumeMatch() {
    const match = ensureMatch()
    if (match.status !== 'paused' && match.status !== 'ready') {
      return
    }

    await startMatch()
  }

  async function addOrUpdateEvent(input: EventDraftInput) {
    const match = ensureMatch()
    const now = new Date().toISOString()
    const time = buildEventTime(input.timestampMs)

    if (input.eventId) {
      const existingEvent = match.events.find((event) => event.id === input.eventId)
      if (!existingEvent) {
        return null
      }

      Object.assign(existingEvent, {
        type: input.type,
        teamId: input.teamId,
        playerId: input.playerId,
        note: input.note.trim(),
        updatedAt: now,
      })
      touchMatch()
      await persist()
      return existingEvent
    }

    const event: MatchEvent = {
      id: nanoid(12),
      matchId: match.id,
      type: input.type,
      teamId: input.teamId,
      playerId: input.playerId,
      minute: time.minute,
      second: time.second,
      timestampMs: input.timestampMs,
      note: input.note.trim(),
      createdAt: now,
      updatedAt: now,
      order: nextEventOrder(),
    }

    match.events.push(event)
    touchMatch()
    lastUndoneEvent.value = null
    vibrate([12, 16, 12])
    await persist()
    return event
  }

  async function removeEvent(eventId: string, trackUndo = false) {
    const match = ensureMatch()
    const event = match.events.find((entry) => entry.id === eventId) ?? null
    if (!event) {
      return null
    }

    match.events = match.events.filter((entry) => entry.id !== eventId)
    if (trackUndo) {
      lastUndoneEvent.value = event
    }
    touchMatch()
    await persist()
    return event
  }

  async function undoLastEvent() {
    const lastEvent = orderedEvents.value[orderedEvents.value.length - 1]
    if (!lastEvent) {
      return null
    }

    return removeEvent(lastEvent.id, true)
  }

  async function restoreLastUndoneEvent() {
    const match = ensureMatch()
    if (!lastUndoneEvent.value) {
      return null
    }

    if (match.events.some((event) => event.id === lastUndoneEvent.value?.id)) {
      return null
    }

    match.events.push(lastUndoneEvent.value)
    touchMatch()
    const restored = lastUndoneEvent.value
    lastUndoneEvent.value = null
    await persist()
    return restored
  }

  async function endMatch() {
    const match = ensureMatch()
    if (match.status === 'finished') {
      return match.id
    }

    if (match.status === 'in_progress') {
      match.timer.elapsedMs = getMatchElapsedMs(match, Date.now())
      match.timer.lastResumedAt = null
    }

    const now = new Date().toISOString()
    match.timer.endedAt = now
    match.endedAt = now
    match.status = 'finished'
    touchMatch()
    stopTicker()

    const finishedMatch = structuredClone(match)
    await saveFinishedMatch(finishedMatch)
    currentMatch.value = null
    lastUndoneEvent.value = null
    await persist()

    return finishedMatch.id
  }

  async function discardCurrentMatch() {
    currentMatch.value = null
    lastUndoneEvent.value = null
    stopTicker()
    await persist()
  }

  function getPlayersForTeam(teamId: string | null | undefined) {
    return currentMatch.value ? getPlayersByTeam(currentMatch.value, teamId) : []
  }

  return {
    addOrUpdateEvent,
    awayTeam,
    canRegisterEvents,
    createMatch,
    currentMatch,
    discardCurrentMatch,
    elapsedMs,
    endMatch,
    getPlayersForTeam,
    hasCurrentMatch,
    homeTeam,
    hydrate,
    hydrated,
    lastUndoneEvent,
    orderedEvents,
    pauseMatch,
    removeEvent,
    resumeMatch,
    restoreLastUndoneEvent,
    score,
    startMatch,
    statusLabel,
    undoLastEvent,
  }
})
