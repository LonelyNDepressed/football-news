import { Link } from 'react-router-dom'
import { SNAPSHOT } from '../data/live.js'
import { getCompetition } from '../data/competitions.js'
import { formatShortDay, formatTime, hasScore, isLive, relativeTime, statusLabel } from '../lib/live.js'
import { useMounted } from '../lib/useMounted.js'

export function SampleBanner() {
  if (!SNAPSHOT.sample) return null
  return (
    <div className="rounded-xl bg-amber-100 px-4 py-2 text-sm font-semibold text-amber-900 ring-1 ring-amber-300">
      Sample data for preview only — these are not real results. Add your football-data.org key to go live.
    </div>
  )
}

export function Freshness({ iso, label = 'Updated' }) {
  const mounted = useMounted()
  if (!iso) return null
  const text = mounted ? relativeTime(iso) : `${formatTime(iso, 'UTC')} UTC`
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-ink-400">
      <span className="h-1.5 w-1.5 rounded-full bg-pitch-500" aria-hidden="true" />
      {label} {text}
    </span>
  )
}

export function EmptyState({ title, children }) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-ink-200 bg-white px-6 py-10 text-center">
      <p className="font-display text-xl text-ink-800">{title}</p>
      <p className="mx-auto mt-2 max-w-md text-sm text-ink-500">{children}</p>
    </div>
  )
}

export function MatchRow({ match, timeZone, showComp = false, showDate = false }) {
  const label = statusLabel(match)
  const live = isLive(match)
  const homeWon = match.winner === 'HOME_TEAM'
  const awayWon = match.winner === 'AWAY_TEAM'
  return (
    <li
      className={`grid items-center gap-2 px-3 py-2.5 text-sm sm:px-4 ${
        showDate ? 'grid-cols-[4.25rem_1fr_auto_1fr]' : 'grid-cols-[3.25rem_1fr_auto_1fr]'
      }`}
    >
      <span className={`text-xs font-bold ${live ? 'text-rose-600' : 'text-ink-400'}`}>
        {live && <span className="mr-1 inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-rose-600 align-middle" />}
        {showDate && <span className="block font-semibold text-ink-500">{formatShortDay(match.utcDate, timeZone)}</span>}
        {label || formatTime(match.utcDate, timeZone)}
      </span>
      <span className={`truncate text-right ${homeWon ? 'font-bold text-ink-900' : 'text-ink-700'}`}>
        {match.home.name}
      </span>
      <span
        className={`min-w-[3.25rem] rounded-md px-2 py-0.5 text-center font-bold tabular-nums ${
          hasScore(match) ? (live ? 'bg-rose-50 text-rose-700' : 'bg-ink-100 text-ink-900') : 'text-ink-300'
        }`}
      >
        {hasScore(match) ? `${match.score.home} – ${match.score.away}` : 'v'}
      </span>
      <span className={`truncate ${awayWon ? 'font-bold text-ink-900' : 'text-ink-700'}`}>
        {match.away.name}
        {showComp && <span className="ml-2 text-xs text-ink-300">{getCompetition(match.comp)?.short}</span>}
      </span>
    </li>
  )
}

export function MatchList({ matches, timeZone, showComp, showDate }) {
  return (
    <ul className="divide-y divide-ink-100">
      {matches.map((m) => (
        <MatchRow key={m.id} match={m} timeZone={timeZone} showComp={showComp} showDate={showDate} />
      ))}
    </ul>
  )
}

const FORM_STYLE = { W: 'bg-pitch-500', D: 'bg-ink-300', L: 'bg-rose-500' }

export function StandingsTable({ group, compact = false, limit, highlightId }) {
  const rows = limit ? group.rows.slice(0, limit) : group.rows
  const cell = 'px-1.5 py-2 text-center tabular-nums'
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="text-xs uppercase tracking-wide text-ink-400">
          <tr className="border-b border-ink-100">
            <th className="px-2 py-2 text-left font-semibold">#</th>
            <th className="py-2 text-left font-semibold">Team</th>
            <th className={`${cell} font-semibold`} title="Played">P</th>
            {!compact && (
              <>
                <th className={`${cell} hidden font-semibold sm:table-cell`} title="Won">W</th>
                <th className={`${cell} hidden font-semibold sm:table-cell`} title="Drawn">D</th>
                <th className={`${cell} hidden font-semibold sm:table-cell`} title="Lost">L</th>
                <th className={`${cell} hidden font-semibold md:table-cell`} title="Goals for">GF</th>
                <th className={`${cell} hidden font-semibold md:table-cell`} title="Goals against">GA</th>
              </>
            )}
            <th className={`${cell} font-semibold`} title="Goal difference">GD</th>
            <th className={`${cell} font-semibold text-ink-700`} title="Points">Pts</th>
            {!compact && <th className="hidden px-2 py-2 text-left font-semibold lg:table-cell">Form</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr
              key={r.team.full}
              className={`border-b border-ink-50 last:border-0 ${highlightId != null && r.team.id === highlightId ? 'bg-pitch-50 font-semibold' : ''}`}
            >
              <td className="px-2 py-2 text-ink-400 tabular-nums">{r.pos}</td>
              <td className="max-w-[10rem] truncate py-2 font-medium text-ink-900 sm:max-w-none">{r.team.name}</td>
              <td className={cell}>{r.played}</td>
              {!compact && (
                <>
                  <td className={`${cell} hidden sm:table-cell`}>{r.won}</td>
                  <td className={`${cell} hidden sm:table-cell`}>{r.draw}</td>
                  <td className={`${cell} hidden sm:table-cell`}>{r.lost}</td>
                  <td className={`${cell} hidden md:table-cell`}>{r.gf}</td>
                  <td className={`${cell} hidden md:table-cell`}>{r.ga}</td>
                </>
              )}
              <td className={cell}>{r.gd > 0 ? `+${r.gd}` : r.gd}</td>
              <td className={`${cell} font-bold text-ink-900`}>{r.points}</td>
              {!compact && (
                <td className="hidden px-2 py-2 lg:table-cell">
                  <span className="flex gap-1">
                    {r.form.slice(-5).map((f, i) => (
                      <span key={i} className={`h-2 w-2 rounded-full ${FORM_STYLE[f] || 'bg-ink-200'}`} title={f} />
                    ))}
                  </span>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function ScorersList({ scorers, limit = 10 }) {
  return (
    <ol className="divide-y divide-ink-100">
      {scorers.slice(0, limit).map((s, i) => (
        <li key={`${s.player}-${i}`} className="flex items-center gap-3 px-1 py-2 text-sm">
          <span className="w-5 text-right text-ink-400 tabular-nums">{i + 1}</span>
          <span className="min-w-0 flex-1">
            <span className="block truncate font-semibold text-ink-900">{s.player}</span>
            <span className="block truncate text-xs text-ink-400">{s.team.name}</span>
          </span>
          {s.assists != null && <span className="text-xs text-ink-400 tabular-nums">{s.assists} ast</span>}
          <span className="w-8 text-right font-bold text-ink-900 tabular-nums">{s.goals}</span>
        </li>
      ))}
    </ol>
  )
}

export function NewsList({ items }) {
  const mounted = useMounted()
  return (
    <ul className="divide-y divide-ink-100">
      {items.map((n) => (
        <li key={n.link}>
          <a
            href={n.link}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="group block px-1 py-3"
          >
            <span className="block font-semibold leading-snug text-ink-900 group-hover:text-pitch-700">{n.title}</span>
            <span className="mt-1 block text-xs text-ink-400">
              {n.source} · {mounted ? relativeTime(n.published) : `${formatTime(n.published, 'UTC')} UTC`} ↗
            </span>
          </a>
        </li>
      ))}
    </ul>
  )
}

export function Panel({ title, to, linkLabel = 'See all', children, aside }) {
  return (
    <section className="overflow-hidden rounded-2xl bg-white ring-1 ring-ink-100">
      <header className="flex items-center justify-between gap-3 border-b border-ink-100 px-4 py-3">
        <h2 className="font-display text-lg text-ink-900">{title}</h2>
        <span className="flex items-center gap-3">
          {aside}
          {to && (
            <Link to={to} className="text-sm font-semibold text-pitch-700 hover:text-pitch-900">
              {linkLabel} →
            </Link>
          )}
        </span>
      </header>
      {children}
    </section>
  )
}
