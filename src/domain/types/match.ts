export type MatchStatus = 'ready' | 'in_progress' | 'paused' | 'finished'

export type TeamSide = 'home' | 'away'

export type MatchEventType = 'goal' | 'yellow_card' | 'red_card'

export interface MatchTeam {
  id: string
  matchId: string
  side: TeamSide
  name: string
  color: string
}

export interface MatchPlayer {
  id: string
  matchId: string
  teamId: string
  name: string
  number?: string
  active: boolean
}

export interface MatchEvent {
  id: string
  matchId: string
  type: MatchEventType
  teamId: string
  playerId: string | null
  minute: number
  second: number
  timestampMs: number
  note: string
  createdAt: string
  updatedAt: string
  order: number
}

export interface MatchTimerState {
  elapsedMs: number
  lastResumedAt: string | null
  startedAt: string | null
  endedAt: string | null
}

export interface MatchRecord {
  id: string
  createdAt: string
  updatedAt: string
  endedAt: string | null
  status: MatchStatus
  durationMinutes: number
  currentPeriod: number
  totalPeriods: number
  refereeName: string
  location: string
  timer: MatchTimerState
  teams: MatchTeam[]
  players: MatchPlayer[]
  events: MatchEvent[]
}

export interface CreateMatchInput {
  durationMinutes: number
  totalPeriods: number
  refereeName: string
  location: string
  teams: Array<{
    side: TeamSide
    name: string
    color: string
    players: Array<{
      name: string
      number?: string
    }>
  }>
}

export interface EventDraftInput {
  eventId?: string
  type: MatchEventType
  teamId: string
  playerId: string | null
  timestampMs: number
  note: string
}

export interface MatchScore {
  home: number
  away: number
}
