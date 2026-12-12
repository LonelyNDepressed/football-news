import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { EmptyState, SampleBanner } from '../components/live.jsx'
import { TeamBadge } from '../components/team.jsx'
import { SearchIcon } from '../components/Icons.jsx'
import { SNAPSHOT } from '../data/live.js'
import { COMPETITIONS, getCompetition } from '../data/competitions.js'
import { homeCompetition, useFavouriteTeam } from '../lib/teams.js'

function normalize(s) {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
}

export default function TeamsPage() {
  const [q, setQ] = useState('')
  const { team: favourite } = useFavouriteTeam()

  const groups = useMemo(() => {
    const term = normalize(q.trim())
    const match = (t) => !term || normalize(`${t.name} ${t.short} ${t.tla} ${t.country}`).includes(term)
    const byComp = new Map()
    for (const t of SNAPSHOT.teams.filter(match)) {
      const code = homeCompetition(t)
      if (!byComp.has(code)) byComp.set(code, [])
      byComp.get(code).push(t)
    }
    const order = [...COMPETITIONS.map((c) => c.code), 'NATIONAL']
    return order
      .filter((code) => byComp.has(code))
      .map((code) => ({
        code,
        name: code === 'NATIONAL' ? 'National teams' : getCompetition(code).name,
        teams: byComp.get(code).sort((a, b) => a.short.localeCompare(b.short)),
      }))
  }, [q])

  const total = groups.reduce((n, g) => n + g.teams.length, 0)

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8">
      <h1 className="font-display text-3xl text-ink-900 sm:text-4xl">Follow your team</h1>
      <p className="mt-2 max-w-2xl text-ink-500">
        Every club and national team we cover has its own hub: transfer news, manager updates, injuries, fixtures,
        results, league position, and squad. Follow one and it&apos;s pinned to the top of the site for you.
      </p>
      <div className="mt-4">
        <SampleBanner />
      </div>

      {favourite && (
        <Link
          to={`/teams/${favourite.slug}`}
          className="mt-6 flex items-center gap-4 rounded-2xl p-4 transition hover:opacity-95"
          style={{ background: favourite.colors.primary, color: favourite.colors.onPrimary }}
        >
          <TeamBadge team={favourite} />
          <span>
            <span className="block text-xs font-bold uppercase tracking-widest opacity-80">Your team</span>
            <span className="block font-display text-xl">{favourite.name}</span>
          </span>
          <span className="ml-auto font-semibold">Open hub →</span>
        </Link>
      )}

      {SNAPSHOT.teams.length === 0 ? (
        <div className="mt-6">
          <EmptyState title="Team hubs are on their way">
            Every team&apos;s hub appears here automatically once the data feed has run.
          </EmptyState>
        </div>
      ) : (
        <>
          <form role="search" className="mt-6 max-w-xl" onSubmit={(e) => e.preventDefault()}>
            <label className="relative block">
              <span className="sr-only">Search teams</span>
              <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-300" />
              <input
                id="team-search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={`Search ${SNAPSHOT.teams.length} teams — “Arsenal”, “Napoli”, “Brazil”…`}
                className="w-full rounded-full border border-ink-200 bg-white py-3 pl-12 pr-4 focus:border-pitch-500 focus:outline-none"
              />
            </label>
          </form>
          {q && <p className="mt-3 text-sm text-ink-500">{total} team{total === 1 ? '' : 's'} found</p>}

          <div className="mt-6 space-y-8">
            {groups.map((g) => (
              <section key={g.code} aria-labelledby={`g-${g.code}`}>
                <h2 id={`g-${g.code}`} className="mb-3 text-sm font-bold uppercase tracking-widest text-ink-400">
                  {g.name}
                </h2>
                <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                  {g.teams.map((t) => (
                    <li key={t.slug}>
                      <Link
                        to={`/teams/${t.slug}`}
                        className="flex items-center gap-3 rounded-xl bg-white p-2.5 ring-1 ring-ink-100 transition hover:-translate-y-0.5 hover:shadow-md"
                      >
                        <TeamBadge team={t} size="sm" />
                        <span className="min-w-0">
                          <span className="block truncate font-semibold text-ink-900">{t.short}</span>
                          <span className="block truncate text-xs text-ink-400">{t.country}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
            {groups.length === 0 && <p className="text-ink-500">No team matches “{q}”.</p>}
          </div>
        </>
      )}
    </div>
  )
}
