// Turns the live snapshot into ready-to-post Instagram carousels + captions.
import { COMPETITIONS, getCompetition } from '../data/competitions.js'
import { SITE } from '../config.js'
import { dayKey, formatDay, formatTime, isFinished, isUpcoming, sortMatches } from './live.js'
import { BASE_HASHTAGS, numberSlides } from './instagram.js'

const MATCHES_PER_SLIDE = 7
const ROWS_PER_SLIDE = 10
const COMP_TAGS = {
  PL: '#PremierLeague',
  PD: '#LaLiga',
  SA: '#SerieA',
  BL1: '#Bundesliga',
  FL1: '#Ligue1',
  CL: '#ChampionsLeague',
  ELC: '#Championship',
  DED: '#Eredivisie',
  PPL: '#LigaPortugal',
  BSA: '#Brasileirao',
  WC: '#WorldCup',
  EC: '#EURO',
}

export const DAILY_POST_TYPES = [
  { id: 'results', label: 'Latest results', accent: 'emerald' },
  { id: 'fixtures', label: 'Upcoming fixtures', accent: 'sky' },
  { id: 'table', label: 'League table', accent: 'indigo', needsComp: true },
  { id: 'scorers', label: 'Top scorers', accent: 'amber', needsComp: true },
]

function chunk(list, size) {
  const out = []
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size))
  return out
}

function hashtags(codes, extra) {
  const tags = [...extra, ...codes.map((c) => COMP_TAGS[c]).filter(Boolean), ...BASE_HASHTAGS]
  return [...new Set(tags)].slice(0, 12).join(' ')
}

const footer = (lines) => [
  '',
  `📲 Live scores, tables & news — link in bio. Follow @${SITE.instagramHandle} for daily updates.`,
  '',
  ...lines,
]

function cta(kicker) {
  return {
    type: 'cta',
    kicker,
    heading: 'Every score. Every table.',
    text: 'Live scores, league tables, and the day’s headlines — link in bio.',
  }
}

// Matches on one calendar day (in `timeZone`), grouped into per-competition slides.
function matchDayPost({ matches, kicker, title, subtitle, center, timeZone, tags, captionTitle }) {
  const byComp = new Map()
  for (const m of sortMatches(matches)) {
    if (!byComp.has(m.comp)) byComp.set(m.comp, [])
    byComp.get(m.comp).push(m)
  }
  const order = COMPETITIONS.map((c) => c.code).filter((c) => byComp.has(c))
  const slides = [{ type: 'cover', kicker, title, subtitle }]
  for (const code of order) {
    const pages = chunk(byComp.get(code), MATCHES_PER_SLIDE)
    pages.forEach((page, i) =>
      slides.push({
        type: 'matches',
        kicker,
        title: getCompetition(code).short,
        subtitle: pages.length > 1 ? `${subtitle} · ${i + 1}/${pages.length}` : subtitle,
        matches: page.map((m) => ({
          home: m.home.name,
          away: m.away.name,
          center: center(m, timeZone),
          winner: m.winner,
        })),
      }),
    )
  }
  slides.push(cta(kicker))

  const lines = [captionTitle, '']
  for (const code of order) {
    lines.push(`${getCompetition(code).short}:`)
    for (const m of byComp.get(code)) lines.push(`${m.home.name} ${center(m, timeZone)} ${m.away.name}`)
    lines.push('')
  }
  const caption = [...lines.slice(0, 40), ...footer([hashtags(order, tags)])].join('\n')
  return { slides: numberSlides(slides), caption }
}

function buildResults(snapshot, timeZone) {
  const finished = snapshot.matches.filter(isFinished)
  if (!finished.length) return null
  const lastDay = dayKey(sortMatches(finished).at(-1).utcDate, timeZone)
  const matches = finished.filter((m) => dayKey(m.utcDate, timeZone) === lastDay)
  const label = formatDay(matches[0].utcDate, timeZone)
  return {
    ...matchDayPost({
      matches,
      kicker: 'Results',
      title: `${label}: every result`,
      subtitle: label,
      center: (m) => `${m.score.home}–${m.score.away}`,
      timeZone,
      tags: ['#FootballResults', '#FullTime'],
      captionTitle: `📊 FULL-TIME — ${label}`,
    }),
    filename: `results-${lastDay}`,
  }
}

function buildFixtures(snapshot, timeZone, tzLabel) {
  const upcoming = snapshot.matches.filter(isUpcoming)
  if (!upcoming.length) return null
  const firstDay = dayKey(sortMatches(upcoming)[0].utcDate, timeZone)
  const matches = upcoming.filter((m) => dayKey(m.utcDate, timeZone) === firstDay)
  const label = formatDay(matches[0].utcDate, timeZone)
  return {
    ...matchDayPost({
      matches,
      kicker: 'Fixtures',
      title: `${label}: who’s playing`,
      subtitle: `Kick-offs in ${tzLabel}`,
      center: (m, tz) => formatTime(m.utcDate, tz),
      timeZone,
      tags: ['#Fixtures', '#MatchDay'],
      captionTitle: `🗓️ FIXTURES — ${label} (${tzLabel})`,
    }),
    filename: `fixtures-${firstDay}`,
  }
}

function buildTable(snapshot, code) {
  const comp = getCompetition(code)
  const group = snapshot.standings[code]?.groups?.[0]
  if (!comp || !group?.rows?.length) return null
  const md = snapshot.standings[code].season?.currentMatchday
  const leader = group.rows[0]
  const kicker = `${comp.short} table`
  const subtitle = md ? `After matchday ${md}` : 'Latest standings'
  const pages = chunk(group.rows, ROWS_PER_SLIDE)
  const slides = [
    { type: 'cover', kicker, title: `The ${comp.short} table`, subtitle },
    { type: 'stat', kicker, stat: String(leader.points), label: `points for ${leader.team.name} at the top` },
    ...pages.map((rows) => ({
      type: 'rows',
      kicker,
      title: comp.short,
      subtitle: `Positions ${rows[0].pos}–${rows.at(-1).pos}`,
      columns: ['P', 'GD', 'Pts'],
      rows: rows.map((r) => ({ rank: r.pos, name: r.team.name, values: [r.played, r.gd > 0 ? `+${r.gd}` : r.gd, r.points] })),
    })),
    cta(kicker),
  ]
  const caption = [
    `📈 ${comp.name.toUpperCase()} TABLE — ${subtitle}`,
    '',
    ...group.rows.slice(0, 5).map((r) => `${r.pos}. ${r.team.name} — ${r.points} pts`),
    '',
    `Who finishes top? 👇`,
    ...footer([hashtags([code], ['#LeagueTable', '#Standings'])]),
  ].join('\n')
  return { slides: numberSlides(slides), caption, filename: `table-${comp.slug}` }
}

function buildScorers(snapshot, code) {
  const comp = getCompetition(code)
  const list = (snapshot.scorers[code] || []).slice(0, ROWS_PER_SLIDE)
  if (!comp || !list.length) return null
  const leader = list[0]
  const kicker = `${comp.short} scorers`
  const slides = [
    { type: 'cover', kicker, title: `${comp.short}: the Golden Boot race`, subtitle: 'Top 10 scorers' },
    { type: 'stat', kicker, stat: String(leader.goals), label: `goals for ${leader.player} (${leader.team.name})` },
    {
      type: 'rows',
      kicker,
      title: 'Top scorers',
      subtitle: comp.short,
      columns: ['Goals'],
      rows: list.map((s, i) => ({ rank: i + 1, name: s.player, sub: s.team.tla || s.team.name, values: [s.goals] })),
    },
    cta(kicker),
  ]
  const caption = [
    `⚽ ${comp.name.toUpperCase()} TOP SCORERS`,
    '',
    ...list.slice(0, 5).map((s, i) => `${i + 1}. ${s.player} (${s.team.name}) — ${s.goals}`),
    '',
    `Who wins the Golden Boot? 👇`,
    ...footer([hashtags([code], ['#GoldenBoot', '#TopScorers'])]),
  ].join('\n')
  return { slides: numberSlides(slides), caption, filename: `scorers-${comp.slug}` }
}

export function buildDailyPost(type, snapshot, { comp = 'PL', timeZone = SITE.postTimeZone, tzLabel = SITE.postTimeZoneLabel } = {}) {
  if (type === 'results') return buildResults(snapshot, timeZone)
  if (type === 'fixtures') return buildFixtures(snapshot, timeZone, tzLabel)
  if (type === 'table') return buildTable(snapshot, comp)
  if (type === 'scorers') return buildScorers(snapshot, comp)
  return null
}

export function compsWith(type, snapshot) {
  const key = type === 'table' ? 'standings' : 'scorers'
  return COMPETITIONS.filter((c) => {
    const v = snapshot[key][c.code]
    return key === 'standings' ? v?.groups?.[0]?.rows?.length : v?.length
  })
}
