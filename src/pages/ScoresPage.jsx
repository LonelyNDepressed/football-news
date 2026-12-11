import { useState } from 'react'
import AdSlot from '../components/AdSlot.jsx'
import { EmptyState, Freshness, MatchList, SampleBanner } from '../components/live.jsx'
import { SNAPSHOT } from '../data/live.js'
import { COMPETITIONS } from '../data/competitions.js'
import { groupByDay } from '../lib/live.js'
import { useMounted } from '../lib/useMounted.js'

export default function ScoresPage() {
  const mounted = useMounted()
  const timeZone = mounted ? undefined : 'UTC'
  const [filter, setFilter] = useState('ALL')
  const present = COMPETITIONS.filter((c) => SNAPSHOT.matches.some((m) => m.comp === c.code))
  const matches = filter === 'ALL' ? SNAPSHOT.matches : SNAPSHOT.matches.filter((m) => m.comp === filter)
  const days = groupByDay(matches, timeZone)

  const chip = (active) =>
    `shrink-0 rounded-full px-3 py-1.5 text-sm font-semibold transition ${
      active ? 'bg-pitch-600 text-white' : 'bg-white text-ink-600 ring-1 ring-ink-200 hover:bg-pitch-50'
    }`

  return (
    <div className="mx-auto max-w-4xl px-4 pt-8">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h1 className="font-display text-3xl text-ink-900 sm:text-4xl">Scores &amp; fixtures</h1>
        <Freshness iso={SNAPSHOT.updated.matches} />
      </div>
      <p className="mt-2 text-ink-500">
        Results from the last three days and fixtures for the week ahead across {COMPETITIONS.length} competitions.{' '}
        {mounted ? 'Kick-off times are in your local time.' : 'Kick-off times in UTC.'}
      </p>
      <div className="mt-4">
        <SampleBanner />
      </div>

      {present.length > 1 && (
        <div className="mt-5 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
          <button type="button" onClick={() => setFilter('ALL')} className={chip(filter === 'ALL')}>
            All
          </button>
          {present.map((c) => (
            <button key={c.code} type="button" onClick={() => setFilter(c.code)} className={chip(filter === c.code)}>
              {c.short}
            </button>
          ))}
        </div>
      )}

      <div className="mt-6 space-y-8">
        {days.length === 0 && (
          <EmptyState title="No matches right now">
            Scores and fixtures appear here automatically and refresh every 15 minutes. Check back soon.
          </EmptyState>
        )}
        {days.map((day, i) => (
          <section key={day.key} aria-labelledby={`day-${day.key}`}>
            <h2 id={`day-${day.key}`} className="mb-3 text-sm font-bold uppercase tracking-widest text-ink-400">
              {day.label}
            </h2>
            <div className="space-y-4">
              {day.comps.map((c) => (
                <div key={c.code} className="overflow-hidden rounded-2xl bg-white ring-1 ring-ink-100">
                  <h3 className="border-b border-ink-100 bg-ink-50/60 px-4 py-2 text-sm font-bold text-ink-700">{c.name}</h3>
                  <MatchList matches={c.matches} timeZone={timeZone} />
                </div>
              ))}
            </div>
            {i === 1 && <AdSlot className="mt-6" />}
          </section>
        ))}
      </div>
    </div>
  )
}
