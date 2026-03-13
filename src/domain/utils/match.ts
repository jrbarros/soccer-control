import type {
  MatchEvent,
  MatchEventType,
  MatchRecord,
  MatchScore,
  MatchStatus,
  MatchTeam,
  TeamSide,
} from '@/domain/types/match'
import { formatClock, formatEventStamp, msToClockParts } from '@/domain/utils/time'

const EVENT_TITLES: Record<MatchEventType, string> = {
  goal: 'Gol',
  yellow_card: 'Cartão amarelo',
  red_card: 'Cartão vermelho',
}

const STATUS_TITLES: Record<MatchStatus, string> = {
  ready: 'Pronta para começar',
  in_progress: 'Em andamento',
  paused: 'Pausada',
  finished: 'Encerrada',
}

export const TEAM_COLOR_OPTIONS = [
  '#16d5ff',
  '#ffd64d',
  '#38ef7d',
  '#ff6b7a',
  '#9b8cff',
  '#f97316',
]

export function sortMatchEvents(events: MatchEvent[]) {
  return [...events].sort((left, right) => {
    if (left.timestampMs === right.timestampMs) {
      return left.order - right.order
    }

    return left.timestampMs - right.timestampMs
  })
}

export function getMatchElapsedMs(match: MatchRecord, nowMs = Date.now()) {
  if (match.status === 'finished') {
    return match.timer.elapsedMs
  }

  if (match.status === 'in_progress' && match.timer.lastResumedAt) {
    return match.timer.elapsedMs + (nowMs - new Date(match.timer.lastResumedAt).getTime())
  }

  return match.timer.elapsedMs
}

export function deriveMatchScore(match: MatchRecord): MatchScore {
  return sortMatchEvents(match.events).reduce<MatchScore>(
    (score, event) => {
      if (event.type !== 'goal') {
        return score
      }

      const team = getTeamById(match, event.teamId)
      if (team?.side === 'home') {
        score.home += 1
      }

      if (team?.side === 'away') {
        score.away += 1
      }

      return score
    },
    { home: 0, away: 0 },
  )
}

export function getTeamById(match: MatchRecord, teamId: string | null | undefined) {
  return match.teams.find((team) => team.id === teamId) ?? null
}

export function getPlayerById(match: MatchRecord, playerId: string | null | undefined) {
  return match.players.find((player) => player.id === playerId) ?? null
}

export function getTeamBySide(match: MatchRecord, side: TeamSide) {
  return match.teams.find((team) => team.side === side) ?? null
}

export function getPlayersByTeam(match: MatchRecord, teamId: string | null | undefined) {
  return match.players.filter((player) => player.teamId === teamId)
}

export function getEventTitle(type: MatchEventType) {
  return EVENT_TITLES[type]
}

export function getStatusTitle(status: MatchStatus) {
  return STATUS_TITLES[status]
}

export function describeEvent(match: MatchRecord, event: MatchEvent) {
  const team = getTeamById(match, event.teamId)
  const player = getPlayerById(match, event.playerId)
  const title = getEventTitle(event.type)
  const playerName = player?.name ?? (event.type === 'goal' ? 'Sem jogador' : 'Sem identificação')
  const note = event.note ? ` • ${event.note}` : ''

  return `${title} • ${playerName} • ${team?.name ?? 'Time'}${note}`
}

export function getEventTone(type: MatchEventType) {
  if (type === 'goal') {
    return 'text-[var(--color-goal)]'
  }

  if (type === 'yellow_card') {
    return 'text-[var(--color-yellow-card)]'
  }

  return 'text-[var(--color-red-card)]'
}

export function getEventBadge(type: MatchEventType) {
  if (type === 'goal') {
    return 'GO'
  }

  if (type === 'yellow_card') {
    return 'AM'
  }

  return 'VM'
}

export function makeEventTimeLabel(event: MatchEvent) {
  return formatEventStamp(event.minute, event.second)
}

export function buildEventTime(timestampMs: number) {
  const { minute, second } = msToClockParts(timestampMs)
  return { minute, second }
}

export function getTimelineGroups(match: MatchRecord) {
  return {
    goals: sortMatchEvents(match.events).filter((event) => event.type === 'goal'),
    cards: sortMatchEvents(match.events).filter((event) => event.type !== 'goal'),
  }
}

export function getPeriodLabel(match: MatchRecord) {
  if (match.totalPeriods <= 1) {
    return 'Tempo único'
  }

  return `${match.currentPeriod}º tempo`
}

export function getDurationProgress(match: MatchRecord, nowMs = Date.now()) {
  const totalMs = match.durationMinutes * 60 * 1000
  const elapsedMs = getMatchElapsedMs(match, nowMs)

  return Math.min(100, Math.round((elapsedMs / totalMs) * 100))
}

export function buildShareSummary(match: MatchRecord) {
  const score = deriveMatchScore(match)
  const homeTeam = getTeamBySide(match, 'home')
  const awayTeam = getTeamBySide(match, 'away')
  const durationText = formatClock(getMatchElapsedMs(match))
  const goals = sortMatchEvents(match.events)
    .filter((event) => event.type === 'goal')
    .map((event) => `• ${makeEventTimeLabel(event)} ${describeEvent(match, event)}`)
    .join('\n')
  const cards = sortMatchEvents(match.events)
    .filter((event) => event.type !== 'goal')
    .map((event) => `• ${makeEventTimeLabel(event)} ${describeEvent(match, event)}`)
    .join('\n')

  return [
    'Resumo da partida',
    `${homeTeam?.name ?? 'Casa'} ${score.home} x ${score.away} ${awayTeam?.name ?? 'Visitante'}`,
    `Duração registrada: ${durationText}`,
    goals ? `Gols:\n${goals}` : 'Gols: nenhum',
    cards ? `Cartões:\n${cards}` : 'Cartões: nenhum',
  ].join('\n\n')
}

export function teamHasPlayers(players: Array<{ name: string }>) {
  return players.some((player) => player.name.trim().length > 0)
}

export function teamPalette(team: MatchTeam | null) {
  return {
    border: `${team?.color ?? '#16d5ff'}55`,
    glow: `${team?.color ?? '#16d5ff'}22`,
  }
}
