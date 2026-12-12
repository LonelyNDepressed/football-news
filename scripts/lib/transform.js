// Pure functions that turn raw football-data.org v4 responses and RSS feeds into
// the compact snapshot the site is built from. No network access here.
import { XMLParser } from 'fast-xml-parser'

export function trimTeam(t) {
  return { id: t?.id ?? null, name: t?.shortName || t?.name || 'TBC', full: t?.name || 'TBC', tla: t?.tla || '' }
}

export function trimMatch(m) {
  return {
    id: m.id,
    utcDate: m.utcDate,
    status: m.status,
    matchday: m.matchday ?? null,
    stage: m.stage ?? null,
    comp: m.competition?.code,
    home: trimTeam(m.homeTeam),
    away: trimTeam(m.awayTeam),
    score: { home: m.score?.fullTime?.home ?? null, away: m.score?.fullTime?.away ?? null },
    winner: m.score?.winner ?? null,
  }
}

export function trimMatches(resp, allowedCodes) {
  return (resp?.matches || [])
    .filter((m) => allowedCodes.includes(m.competition?.code))
    .map(trimMatch)
    .sort((a, b) => a.utcDate.localeCompare(b.utcDate) || a.id - b.id)
}

export function trimStandings(resp) {
  const totals = (resp?.standings || []).filter((s) => s.type === 'TOTAL')
  return {
    season: {
      start: resp?.season?.startDate ?? null,
      end: resp?.season?.endDate ?? null,
      currentMatchday: resp?.season?.currentMatchday ?? null,
    },
    groups: totals.map((s) => ({
      name: s.group ? s.group.replace(/_/g, ' ').replace(/\bGROUP\b/, 'Group') : null,
      rows: (s.table || []).map((r) => ({
        pos: r.position,
        team: trimTeam(r.team),
        played: r.playedGames,
        won: r.won,
        draw: r.draw,
        lost: r.lost,
        gf: r.goalsFor,
        ga: r.goalsAgainst,
        gd: r.goalDifference,
        points: r.points,
        form: r.form ? r.form.split(',').filter(Boolean) : [],
      })),
    })),
  }
}

export function trimScorers(resp) {
  return (resp?.scorers || []).map((s) => ({
    player: s.player?.name || 'Unknown',
    nationality: s.player?.nationality || '',
    team: trimTeam(s.team),
    played: s.playedMatches ?? null,
    goals: s.goals ?? 0,
    assists: s.assists ?? null,
    penalties: s.penalties ?? null,
  }))
}

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '',
  htmlEntities: true,
  processEntities: true,
  trimValues: true,
})

const NAMED = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ',
  lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', ndash: '–', mdash: '—', hellip: '…', pound: '£', euro: '€',
}

// Publishers often put already-encoded text inside CDATA, which XML parsers leave
// as-is. React escapes on render, so decoding here is safe.
function decodeEntities(s) {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] === '#') {
      const code = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)
      return Number.isFinite(code) && code > 0 && code < 0x110000 ? String.fromCodePoint(code) : m
    }
    return NAMED[e.toLowerCase()] ?? m
  })
}

function text(v) {
  if (v == null) return ''
  if (typeof v === 'object') return text(v['#text'] ?? '')
  return decodeEntities(String(v).replace(/<[^>]*>/g, ''))
    .replace(/\s+/g, ' ')
    .trim()
}

function asArray(v) {
  if (!v) return []
  return Array.isArray(v) ? v : [v]
}

// Supports RSS 2.0 and Atom. Returns headline-only items.
export function parseFeed(xml, source) {
  const doc = parser.parse(xml)
  const rssItems = asArray(doc?.rss?.channel?.item).map((i) => {
    // Aggregators like Google News name the original publisher in <source>
    // and repeat it at the end of the title ("Headline - Publisher").
    const publisher = text(i.source)
    let title = text(i.title)
    if (publisher && title.endsWith(` - ${publisher}`)) title = title.slice(0, -(publisher.length + 3))
    return { title, link: text(i.link), published: text(i.pubDate || i['dc:date']), publisher }
  })
  const atomItems = asArray(doc?.feed?.entry).map((e) => {
    const links = asArray(e.link)
    const alt = links.find((l) => !l.rel || l.rel === 'alternate') || links[0]
    return { title: text(e.title), link: alt?.href || text(alt), published: text(e.updated || e.published) }
  })
  return [...rssItems, ...atomItems]
    .map((i) => {
      const t = Date.parse(i.published)
      return {
        title: i.title,
        link: i.link,
        source: i.publisher || source,
        published: Number.isNaN(t) ? null : new Date(t).toISOString(),
      }
    })
    .filter((i) => i.title && /^https?:\/\//.test(i.link) && i.published)
}

export function mergeNews(lists, { now = Date.now(), maxAgeDays = 7, limit = 60 } = {}) {
  const cutoff = now - maxAgeDays * 86400000
  const seen = new Set()
  const out = []
  for (const item of lists.flat().sort((a, b) => b.published.localeCompare(a.published))) {
    const key = item.title.toLowerCase()
    if (seen.has(item.link) || seen.has(key)) continue
    if (Date.parse(item.published) < cutoff || Date.parse(item.published) > now + 3600000) continue
    seen.add(item.link)
    seen.add(key)
    out.push(item)
    if (out.length >= limit) break
  }
  return out
}

export function emptySnapshot() {
  return {
    generatedAt: null,
    sample: false,
    updated: { matches: null, standings: null, scorers: null, news: null },
    matches: [],
    standings: {},
    scorers: {},
    news: [],
    teams: [],
  }
}
