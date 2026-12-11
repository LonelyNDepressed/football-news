import { Link, useParams } from 'react-router-dom'
import AdSlot from '../components/AdSlot.jsx'
import { EmptyState, Freshness, MatchList, Panel, SampleBanner, ScorersList, StandingsTable } from '../components/live.jsx'
import NotFoundPage from './NotFoundPage.jsx'
import { SNAPSHOT } from '../data/live.js'
import { COMPETITIONS, getCompetitionBySlug } from '../data/competitions.js'
import { latestResults, nextFixtures, seasonLabel } from '../lib/live.js'
import { useMounted } from '../lib/useMounted.js'

export default function TablePage() {
  const { slug } = useParams()
  const comp = getCompetitionBySlug(slug)
  const mounted = useMounted()
  if (!comp || !comp.table) return <NotFoundPage />

  const timeZone = mounted ? undefined : 'UTC'
  const standing = SNAPSHOT.standings[comp.code]
  const scorers = SNAPSHOT.scorers[comp.code] || []
  const results = latestResults(SNAPSHOT.matches, 6, [comp.code])
  const fixtures = nextFixtures(SNAPSHOT.matches, 6, [comp.code])
  const others = COMPETITIONS.filter((c) => c.table && c.code !== comp.code)

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8">
      <nav aria-label="Breadcrumb" className="text-sm text-ink-400">
        <Link to="/tables" className="hover:text-pitch-700">Tables</Link>
        <span className="mx-2">/</span>
        <span>{comp.short}</span>
      </nav>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-2">
        <h1 className="font-display text-3xl text-ink-900 sm:text-4xl">
          {comp.name} table {seasonLabel(standing)}
        </h1>
        <Freshness iso={SNAPSHOT.updated.standings} />
      </div>
      <div className="mt-4">
        <SampleBanner />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-6">
          {standing?.groups?.length ? (
            standing.groups.map((g, i) => (
              <Panel key={g.name || i} title={g.name || 'Standings'}>
                <StandingsTable group={g} />
              </Panel>
            ))
          ) : (
            <EmptyState title="Table not available yet">The table appears here automatically once the data feed runs.</EmptyState>
          )}
          <AdSlot />
        </div>

        <aside className="space-y-6">
          {scorers.length > 0 && (
            <Panel title="Top scorers">
              <div className="px-3">
                <ScorersList scorers={scorers} />
              </div>
            </Panel>
          )}
          {fixtures.length > 0 && (
            <Panel title="Next up" to="/scores">
              <MatchList matches={fixtures} timeZone={timeZone} />
            </Panel>
          )}
          {results.length > 0 && (
            <Panel title="Latest results" to="/scores">
              <MatchList matches={results} timeZone={timeZone} />
            </Panel>
          )}
          <nav aria-label="Other tables" className="rounded-2xl bg-white p-4 ring-1 ring-ink-100">
            <h2 className="text-xs font-bold uppercase tracking-widest text-ink-400">Other tables</h2>
            <ul className="mt-2 flex flex-wrap gap-2">
              {others.map((c) => (
                <li key={c.code}>
                  <Link to={`/tables/${c.slug}`} className="block rounded-full bg-ink-50 px-3 py-1 text-sm font-medium text-ink-700 hover:bg-pitch-50 hover:text-pitch-800">
                    {c.short}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </aside>
      </div>
    </div>
  )
}
