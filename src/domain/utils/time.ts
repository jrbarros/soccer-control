export function pad(value: number) {
  return String(value).padStart(2, '0')
}

export function msToClockParts(totalMs: number) {
  const clampedMs = Math.max(0, totalMs)
  const totalSeconds = Math.floor(clampedMs / 1000)

  return {
    minute: Math.floor(totalSeconds / 60),
    second: totalSeconds % 60,
  }
}

export function formatClock(totalMs: number) {
  const { minute, second } = msToClockParts(totalMs)
  return `${pad(minute)}:${pad(second)}`
}

export function formatEventStamp(minute: number, second: number) {
  return `${pad(minute)}'${pad(second)}"`
}

export function formatDateTime(value: string | null) {
  if (!value) {
    return '—'
  }

  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(value))
}

export function formatDateLabel(value: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
  }).format(new Date(value))
}
