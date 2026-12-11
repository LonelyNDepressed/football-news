import { Link } from 'react-router-dom'
import { EmptyState, Freshness, Panel, SampleBanner, StandingsTable } from '../components/live.jsx'
import { SNAPSHOT } from '../data/live.js'
import { COMPETITIONS } from '../data/competitions.js'

export default function TablesPage() {
  const comps = COMPETITIONS.filter((c) => SNAPSHOT.standings[c.code]?.groups?.length)

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h1 className="font-display text-3xl text-ink-900 sm:text-4xl">League tables</h1>
        <Freshness iso={SNAPSHOT.updated.standings} />
      </div>
      <p className="mt-2 text-ink-500">The latest standings across Europe&apos;s top leagues, updated through the day.</p>
      <div className="mt-4">
        <SampleBanner />
      </div>

      {comps.length === 0 ? (
        <div className="mt-6">
          <EmptyState title="Tables are on their way">League tables appear here automatically once the data feed runs.</EmptyState>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {comps.map((c) => (
            <Panel key={c.code} title={c.short} to={`/tables/${c.slug}`} linkLabel="Full table">
              <StandingsTable group={SNAPSHOT.standings[c.code].groups[0]} compact limit={6} />
            </Panel>
          ))}
        </div>
      )}

      <p className="mt-6 text-sm text-ink-400">
        Looking for something else? See <Link to="/scores" className="font-semibold text-pitch-700">scores &amp; fixtures</Link>.
      </p>
    </div>
  )
}
