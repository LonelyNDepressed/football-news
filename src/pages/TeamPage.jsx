import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import AdSlot from '../components/AdSlot.jsx'
import { EmptyState, MatchList, Panel, SampleBanner, StandingsTable } from '../components/live.jsx'
import { FollowButton, TeamBadge } from '../components/team.jsx'
import NotFoundPage from './NotFoundPage.jsx'
import { SNAPSHOT } from '../data/live.js'
import { getCompetition } from '../data/competitions.js'
import { formatDay, formatTime, isFinished, isLive, isUpcoming, relativeTime } from '../lib/live.js'
import { NEWS_TAGS, TAG_STYLE, getTeam, teamDataUrl, teamStandings } from '../lib/teams.js'
import { usePageData } from '../lib/pageData.js'
import { useMounted } from '../lib/useMounted.js'

export default function TeamPage() {
  const { slug } = useParams()
  // Remount per team so each hub loads its own data.
  return <TeamHub key={slug} slug={slug} />
}

function resultFor(match, teamId) {
  if (!isFinished(match)) return null
  if (match.winner === 'DRAW') return 'D'
  const home = match.home.id === teamId
  return (home && match.winner === 'HOME_TEAM') || (!home && match.winner === 'AWAY_TEAM') ? 'W' : 'L'
}

function ageOn(dob, refIso) {
  if (!dob || !refIso) return null
  const [y, m, d] = dob.split('-').map(Number)
  const ref = new Date(refIso)
  let age = ref.getUTCFullYear() - y
  if (ref.getUTCMonth() + 1 < m || (ref.getUTCMonth() + 1 === m && ref.getUTCDate() < d)) age--
  return age
}

const RESULT_STYLE = { W: 'bg-pitch-500 text-white', D: 'bg-ink-300 text-ink-900', L: 'bg-rose-500 text-white' }
const SQUAD_ORDER = ['Goalkeepers', 'Defenders', 'Midfielders', 'Forwards', 'Squad']

function TeamHub({ slug }) {
  const index = getTeam(slug)
  const mounted = useMounted()
  const { data, error } = usePageData(`team:${slug}`, teamDataUrl(slug))
  const [tag, setTag] = useState('all')
  if (!index) return <NotFoundPage />

  const timeZone = mounted ? undefined : 'UTC'
  const team = data?.team
  const matches = data?.matches || []
  const upcoming = matches.filter((m) => isUpcoming(m) || isLive(m))
  const results = matches.filter(isFinished)
  const next = upcoming[0]
  const form = results.slice(-5).map((m) => ({ m, r: resultFor(m, index.id) }))
  const news = data?.news || []
  const shown = tag === 'all' ? news : news.filter((n) => n.tag === tag)
  const tagCounts = Object.fromEntries(NEWS_TAGS.map((t) => [t.id, t.id === 'all' ? news.length : news.filter((n) => n.tag === t.id).length]))
  const standings = teamStandings(index.id)
  const c = index.colors

  return (
    <>
      <section style={{ background: c.primary, color: c.onPrimary }}>
        <div className="mx-auto max-w-6xl px-4 pb-6 pt-8">
          <nav aria-label="Breadcrumb" className="text-sm opacity-80">
            <Link to="/teams" className="hover:underline">Teams</Link>
            <span className="mx-2">/</span>
            <span>{index.short}</span>
          </nav>
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <TeamBadge team={index} size="lg" />
            <div className="min-w-0 flex-1">
              <h1 className="font-display text-3xl leading-tight sm:text-5xl">{index.short}</h1>
              <p className="mt-1 text-sm opacity-85">
                {[index.name !== index.short ? index.name : null, index.country, team?.founded ? `Founded ${team.founded}` : null, team?.venue]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
              {team?.coach && (
                <p className="mt-1 text-sm font-semibold">
                  {index.national ? 'Head coach' : 'Manager'}: {team.coach.name}
                </p>
              )}
            </div>
            <FollowButton team={index} />
          </div>
          <ul className="mt-4 flex flex-wrap gap-2 text-xs font-bold">
            {index.comps.map((code) => (
              <li key={code} className="rounded-full px-2.5 py-1" style={{ boxShadow: `inset 0 0 0 1px ${c.onPrimary}55` }}>
                {getCompetition(code)?.short || code}
              </li>
            ))}
          </ul>
        </div>
        <div style={{ background: c.secondary, height: 6 }} />
      </section>

      <nav aria-label="Team sections" className="sticky top-[6.25rem] z-20 border-b border-ink-100 bg-white/95 backdrop-blur">
        <ul className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-3 py-2 text-sm font-semibold text-ink-600 [scrollbar-width:none]">
          {[
            ['news', 'News'],
            ['fixtures', 'Fixtures & results'],
            ['table', 'League position'],
            ['squad', 'Squad'],
          ].map(([id, label]) => (
            <li key={id} className="shrink-0">
              <a href={`#${id}`} className="block rounded-full px-3 py-1.5 hover:bg-ink-50 hover:text-ink-900">{label}</a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mx-auto max-w-6xl px-4 pt-6">
        <SampleBanner />
        {!data && !error && <p className="py-10 text-center text-ink-400">Loading {index.short}…</p>}
        {error && (
          <EmptyState title="Couldn't load this team right now">Please refresh the page in a moment.</EmptyState>
        )}

        {data && (
          <div className="mt-2 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div className="min-w-0 space-y-10">
              <section id="news" className="scroll-mt-40" aria-labelledby="news-h">
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <h2 id="news-h" className="font-display text-2xl text-ink-900">{index.short} news</h2>
                  {data.newsUpdated && (
                    <span className="text-xs text-ink-400">
                      Updated {mounted ? relativeTime(data.newsUpdated) : `${formatTime(data.newsUpdated, 'UTC')} UTC`}
                    </span>
                  )}
                </div>
                <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
                  {NEWS_TAGS.filter((t) => t.id === 'all' || tagCounts[t.id]).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTag(t.id)}
                      aria-pressed={tag === t.id}
                      className={`shrink-0 rounded-full px-3 py-1.5 text-sm font-semibold transition ${
                        tag === t.id ? 'bg-ink-900 text-white' : 'bg-white text-ink-600 ring-1 ring-ink-200 hover:bg-ink-50'
                      }`}
                    >
                      {t.label} <span className="opacity-60">{tagCounts[t.id]}</span>
                    </button>
                  ))}
                </div>
                <div className="mt-3 rounded-2xl bg-white px-4 ring-1 ring-ink-100">
                  {shown.length ? (
                    <ul className="divide-y divide-ink-100">
                      {shown.map((n) => (
                        <li key={n.link + n.title}>
                          <a href={n.link} target="_blank" rel="noopener noreferrer nofollow" className="group block py-3">
                            <span className={`mr-2 inline-block rounded px-1.5 py-0.5 align-middle text-[10px] font-bold uppercase tracking-wide ${TAG_STYLE[n.tag] || TAG_STYLE.other}`}>
                              {n.tag === 'other' ? 'News' : n.tag}
                            </span>
                            <span className="font-semibold leading-snug text-ink-900 group-hover:text-pitch-700">{n.title}</span>
                            <span className="mt-1 block text-xs text-ink-400">
                              {n.source} · {mounted ? relativeTime(n.published) : `${formatTime(n.published, 'UTC')} UTC`} ↗
                            </span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="py-6 text-center text-sm text-ink-500">
                      No {tag === 'all' ? '' : `${NEWS_TAGS.find((t) => t.id === tag).label.toLowerCase()} `}headlines from the last three weeks
                      yet — this updates through the day.
                    </p>
                  )}
                </div>
              </section>

              <section id="fixtures" className="scroll-mt-40" aria-labelledby="fix-h">
                <h2 id="fix-h" className="font-display text-2xl text-ink-900">Fixtures &amp; results</h2>
                <div className="mt-3 grid gap-6 md:grid-cols-2">
                  <Panel title="Coming up">
                    {upcoming.length ? <MatchList matches={upcoming.slice(0, 6)} timeZone={timeZone} showComp showDate /> : <p className="p-4 text-sm text-ink-500">No fixtures scheduled yet.</p>}
                  </Panel>
                  <Panel title="Recent results">
                    {results.length ? <MatchList matches={results.slice(-6).reverse()} timeZone={timeZone} showComp showDate /> : <p className="p-4 text-sm text-ink-500">No results yet this season.</p>}
                  </Panel>
                </div>
                {matches.length > 12 && (
                  <details className="mt-4 rounded-2xl bg-white ring-1 ring-ink-100">
                    <summary className="cursor-pointer px-4 py-3 font-semibold text-ink-700">Full season — {matches.length} matches</summary>
                    <MatchList matches={matches} timeZone={timeZone} showComp showDate />
                  </details>
                )}
              </section>

              <section id="table" className="scroll-mt-40" aria-labelledby="table-h">
                <h2 id="table-h" className="font-display text-2xl text-ink-900">League position</h2>
                <div className="mt-3 space-y-4">
                  {standings.length ? (
                    standings.map((s) => (
                      <Panel
                        key={`${s.comp.code}-${s.group.name}`}
                        title={`${s.comp.short}${s.group.name ? ` · ${s.group.name}` : ''}: ${ordinal(s.row.pos)}`}
                        to={s.comp.table ? `/tables/${s.comp.slug}` : undefined}
                        linkLabel="Full table"
                      >
                        <StandingsTable group={s.around} compact highlightId={index.id} />
                      </Panel>
                    ))
                  ) : (
                    <p className="text-sm text-ink-500">No league table for {index.short} right now.</p>
                  )}
                </div>
              </section>

              <section id="squad" className="scroll-mt-40" aria-labelledby="squad-h">
                <h2 id="squad-h" className="font-display text-2xl text-ink-900">Squad</h2>
                {team?.squad?.length ? (
                  <div className="mt-3 space-y-5">
                    {SQUAD_ORDER.map((group) => {
                      const players = team.squad.filter((p) => p.group === group)
                      if (!players.length) return null
                      return (
                        <div key={group}>
                          <h3 className="mb-2 text-xs font-bold uppercase tracking-widest text-ink-400">{group}</h3>
                          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                            {players.map((p) => (
                              <li key={p.name + p.dateOfBirth} className="rounded-xl bg-white px-3 py-2 ring-1 ring-ink-100">
                                <span className="block truncate font-semibold text-ink-900">{p.name}</span>
                                <span className="block truncate text-xs text-ink-400">
                                  {[p.position, p.nationality, ageOn(p.dateOfBirth, SNAPSHOT.generatedAt) != null ? `${ageOn(p.dateOfBirth, SNAPSHOT.generatedAt)} yrs` : null]
                                    .filter(Boolean)
                                    .join(' · ')}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-ink-500">Squad list not available.</p>
                )}
              </section>
            </div>

            <aside className="space-y-6 lg:sticky lg:top-40 lg:self-start">
              {next && (
                <section className="overflow-hidden rounded-2xl" style={{ background: c.primary, color: c.onPrimary }}>
                  <div className="p-4">
                    <h2 className="text-xs font-bold uppercase tracking-widest opacity-80">{isLive(next) ? 'Live now' : 'Next match'}</h2>
                    <p className="mt-2 font-display text-xl leading-tight">
                      {next.home.id === index.id ? `vs ${next.away.name} (home)` : `at ${next.home.name} (away)`}
                    </p>
                    <p className="mt-1 text-sm opacity-85">
                      {getCompetition(next.comp)?.short} · {formatDay(next.utcDate, timeZone)} · {formatTime(next.utcDate, timeZone)}
                      {!mounted && ' UTC'}
                    </p>
                  </div>
                </section>
              )}
              {form.length > 0 && (
                <Panel title="Form">
                  <ul className="flex gap-2 p-4">
                    {form.map(({ m, r }) => (
                      <li key={m.id} title={`${m.home.name} ${m.score.home}–${m.score.away} ${m.away.name}`} className={`flex h-9 w-9 items-center justify-center rounded-lg font-display ${RESULT_STYLE[r]}`}>
                        {r}
                      </li>
                    ))}
                  </ul>
                </Panel>
              )}
              {team?.coach && (
                <Panel title={index.national ? 'Head coach' : 'Manager'}>
                  <div className="p-4">
                    <p className="font-display text-lg text-ink-900">{team.coach.name}</p>
                    <p className="mt-1 text-sm text-ink-500">
                      {[team.coach.nationality, team.coach.since ? `In charge since ${team.coach.since.slice(0, 4)}` : null, team.coach.until ? `Contract to ${team.coach.until.slice(0, 4)}` : null]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  </div>
                </Panel>
              )}
              <AdSlot />
            </aside>
          </div>
        )}
      </div>
    </>
  )
}

function ordinal(n) {
  const s = ['th', 'st', 'nd', 'rd']
  const v = n % 100
  return `${n}${s[(v - 20) % 10] || s[v] || s[0]}`
}
