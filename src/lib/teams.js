import { useCallback, useEffect, useState } from 'react'
import { SNAPSHOT } from '../data/live.js'
import { COMPETITIONS } from '../data/competitions.js'

export const NEWS_TAGS = [
  { id: 'all', label: 'All news' },
  { id: 'transfers', label: 'Transfers' },
  { id: 'manager', label: 'Manager' },
  { id: 'injuries', label: 'Injuries' },
  { id: 'matches', label: 'Matches' },
  { id: 'other', label: 'Other' },
]

export const TAG_STYLE = {
  transfers: 'bg-orange-100 text-orange-800',
  manager: 'bg-violet-100 text-violet-800',
  injuries: 'bg-rose-100 text-rose-800',
  matches: 'bg-sky-100 text-sky-800',
  other: 'bg-ink-100 text-ink-600',
}

const COMP_ORDER = Object.fromEntries(COMPETITIONS.map((c, i) => [c.code, i]))

export function getTeam(slug) {
  return SNAPSHOT.teams.find((t) => t.slug === slug)
}

export function teamDataUrl(slug) {
  return `${import.meta.env.BASE_URL}data/teams/${slug}.json`
}

// The league a club is listed under on the picker: its first domestic league,
// else its first competition (e.g. Champions League-only clubs).
export function homeCompetition(team) {
  if (team.national) return 'NATIONAL'
  const sorted = [...team.comps].sort((a, b) => (COMP_ORDER[a] ?? 99) - (COMP_ORDER[b] ?? 99))
  return sorted.find((c) => c !== 'CL') || sorted[0]
}

export function teamStandings(teamId) {
  const out = []
  for (const c of COMPETITIONS) {
    for (const g of SNAPSHOT.standings[c.code]?.groups || []) {
      const i = g.rows.findIndex((r) => r.team.id === teamId)
      if (i === -1) continue
      const from = Math.max(0, Math.min(i - 2, g.rows.length - 5))
      out.push({ comp: c, group: g, row: g.rows[i], around: { ...g, rows: g.rows.slice(from, from + 5) } })
    }
  }
  return out
}

const KEY = 'tft:favourite-team'
const EVENT = 'tft:favourite-change'

function readFavourite() {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}

// The visitor's followed team, stored in their browser only. Null until mounted
// so the prerendered HTML and first client render always match.
export function useFavouriteTeam() {
  const [slug, setSlug] = useState(null)

  useEffect(() => {
    const sync = () => setSlug(readFavourite())
    sync()
    window.addEventListener(EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  const setFavourite = useCallback((next) => {
    try {
      if (next) localStorage.setItem(KEY, next)
      else localStorage.removeItem(KEY)
    } catch {
      // Storage blocked (private mode): following just won't persist.
    }
    setSlug(next)
    window.dispatchEvent(new Event(EVENT))
  }, [])

  const team = slug ? getTeam(slug) : null
  return { slug: team ? slug : null, team, setFavourite }
}
