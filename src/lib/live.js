import { COMPETITIONS, getCompetition } from '../data/competitions.js'

const ORDER = Object.fromEntries(COMPETITIONS.map((c, i) => [c.code, i]))
const FINISHED = new Set(['FINISHED', 'AWARDED'])
const LIVE = new Set(['IN_PLAY', 'PAUSED', 'LIVE'])
const UPCOMING = new Set(['SCHEDULED', 'TIMED'])

export const isFinished = (m) => FINISHED.has(m.status)
export const isLive = (m) => LIVE.has(m.status)
export const isUpcoming = (m) => UPCOMING.has(m.status)

export function dayKey(iso, timeZone) {
  // en-CA formats as YYYY-MM-DD, which sorts correctly.
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(
    new Date(iso),
  )
}

export function formatDay(iso, timeZone) {
  return new Intl.DateTimeFormat('en-GB', { timeZone, weekday: 'long', day: 'numeric', month: 'long' }).format(
    new Date(iso),
  )
}

export function formatShortDay(iso, timeZone) {
  return new Intl.DateTimeFormat('en-GB', { timeZone, weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(iso))
}

export function formatTime(iso, timeZone) {
  return new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit', hour12: false }).format(
    new Date(iso),
  )
}

export function statusLabel(m) {
  if (isFinished(m)) return 'FT'
  if (m.status === 'PAUSED') return 'HT'
  if (isLive(m)) return 'LIVE'
  if (m.status === 'POSTPONED') return 'PPD'
  if (m.status === 'SUSPENDED') return 'SUSP'
  if (m.status === 'CANCELLED') return 'CANC'
  return null
}

export function hasScore(m) {
  return m.score.home != null && m.score.away != null && (isFinished(m) || isLive(m))
}

export function sortMatches(matches) {
  return [...matches].sort(
    (a, b) => a.utcDate.localeCompare(b.utcDate) || (ORDER[a.comp] ?? 99) - (ORDER[b.comp] ?? 99) || a.id - b.id,
  )
}

// [{ key, label, comps: [{ code, name, matches }] }] in chronological order.
export function groupByDay(matches, timeZone) {
  const days = new Map()
  for (const m of sortMatches(matches)) {
    const key = dayKey(m.utcDate, timeZone)
    if (!days.has(key)) days.set(key, { key, label: formatDay(m.utcDate, timeZone), comps: new Map() })
    const comps = days.get(key).comps
    if (!comps.has(m.comp)) comps.set(m.comp, { code: m.comp, name: getCompetition(m.comp)?.name ?? m.comp, matches: [] })
    comps.get(m.comp).matches.push(m)
  }
  return [...days.values()].map((d) => ({
    ...d,
    comps: [...d.comps.values()].sort((a, b) => (ORDER[a.code] ?? 99) - (ORDER[b.code] ?? 99)),
  }))
}

export function latestResults(matches, limit, codes) {
  return sortMatches(matches.filter((m) => isFinished(m) && (!codes || codes.includes(m.comp))))
    .reverse()
    .slice(0, limit)
}

export function nextFixtures(matches, limit, codes) {
  return sortMatches(matches.filter((m) => (isUpcoming(m) || isLive(m)) && (!codes || codes.includes(m.comp)))).slice(
    0,
    limit,
  )
}

export function seasonLabel(standing) {
  const start = standing?.season?.start?.slice(0, 4)
  const end = standing?.season?.end?.slice(0, 4)
  if (!start) return ''
  return end && end !== start ? `${start}/${end.slice(2)}` : start
}

export function relativeTime(iso, now = Date.now()) {
  if (!iso) return ''
  const mins = Math.round((now - Date.parse(iso)) / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins} min ago`
  const hrs = Math.round(mins / 60)
  if (hrs < 24) return `${hrs} hr${hrs === 1 ? '' : 's'} ago`
  const days = Math.round(hrs / 24)
  return `${days} day${days === 1 ? '' : 's'} ago`
}
