// Pure helpers for team hubs: team index, club colours, news queries, headline
// tagging and classification. No network access here.
import { trimMatch } from './transform.js'

export function slugify(text) {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

const COLOR_NAMES = {
  red: '#d0021b', scarlet: '#c8102e', crimson: '#b0122f', maroon: '#7a1f2b', claret: '#7a263a', burgundy: '#7b1f32',
  wine: '#722f37', garnet: '#8a1538', blue: '#1f4fbf', navy: '#14254d', 'navy blue': '#14254d', 'royal blue': '#1d43b8',
  'sky blue': '#6cabdd', 'light blue': '#6cabdd', azure: '#3a8fd6', 'dark blue': '#13275a', sky: '#6cabdd',
  white: '#ffffff', black: '#111111', yellow: '#f6d000', gold: '#c99a2e', amber: '#f2a900', orange: '#f26b0f',
  green: '#138a43', 'dark green': '#0b5d2a', 'bottle green': '#0b4d2c', lime: '#a4cc1e', purple: '#5b2a86',
  violet: '#6a2c91', grey: '#8a8d91', gray: '#8a8d91', silver: '#b8bcc2', brown: '#6b4226', pink: '#e8629c',
  cherry: '#a50b2c', tangerine: '#f28500', amaranth: '#9f1d35', granate: '#8a1538', celeste: '#8ec9f0',
}

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  const lin = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
}

// "Red / White" → { primary, secondary, onPrimary }. Very light primaries swap
// with the secondary so the team banner always has a solid, readable colour.
export function parseColors(clubColors) {
  const names = (clubColors || '')
    .toLowerCase()
    .split(/\s*[/,&]\s*|\s+and\s+/)
    .map((s) => s.trim())
    .filter(Boolean)
  const hexes = names.map((n) => COLOR_NAMES[n] || COLOR_NAMES[n.split(' ').at(-1)]).filter(Boolean)
  let [primary = '#126a46', secondary = '#ffffff'] = hexes
  if (luminance(primary) > 0.75 && hexes[1]) [primary, secondary] = [secondary, primary]
  if (luminance(primary) > 0.75) primary = '#1f2630'
  return { primary, secondary, onPrimary: luminance(primary) > 0.45 ? '#141921' : '#ffffff' }
}

const STRIP = /\b(fc|afc|cf|sc|ssc|ac|as|cd|ud|rc|rcd|sl|sv|vfb|vfl|tsg|bv|bsc|ogc|losc|ca|cr|se|ec|fk|sk|nk|1\.)\b\.?/gi

// Search terms for clubs whose official names make poor news queries.
const QUERY_ALIASES = {
  'Man United': 'Manchester United',
  'Man City': 'Manchester City',
  Inter: 'Inter Milan',
  Milan: 'AC Milan',
  Atleti: 'Atletico Madrid',
  'Barça': 'Barcelona',
  Wolverhampton: 'Wolves',
  Nottingham: 'Nottingham Forest',
  'Brighton Hove': 'Brighton',
  Spurs: 'Tottenham',
  "M'gladbach": 'Borussia Monchengladbach',
  Leverkusen: 'Bayer Leverkusen',
  Bayern: 'Bayern Munich',
  PSG: 'Paris Saint-Germain',
  'Sporting CP': 'Sporting Lisbon',
  Betis: 'Real Betis',
  Athletic: 'Athletic Bilbao',
}

export function newsQuery(team) {
  if (team.national) return `"${team.name}" national football team`
  const base = QUERY_ALIASES[team.short] || team.short || team.name.replace(STRIP, '').replace(/\s+/g, ' ').trim()
  return `"${base}" football`
}

// Words a headline must contain to be tagged to a team from the general feeds.
export function teamAliases(team) {
  const full = team.name.replace(STRIP, '').replace(/\s+/g, ' ').trim()
  const alias = QUERY_ALIASES[team.short]
  // When a short name is ambiguous ("Milan", "Inter"), match only the alias.
  const set = new Set(alias ? [alias, team.name] : [team.short, full])
  return [...set].filter((a) => a && a.length >= 4)
}

function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export function tagHeadlines(news, teams) {
  // National team names ("England") appear in too many club stories to tag reliably.
  const matchers = teams.filter((t) => !t.national).map((t) => ({
    slug: t.slug,
    re: new RegExp(`(^|[^\\p{L}])(${teamAliases(t).map(escapeRe).join('|')})([^\\p{L}]|$)`, 'iu'),
  }))
  const out = {}
  for (const item of news) {
    for (const m of matchers) {
      if (m.re.test(item.title)) (out[m.slug] ||= []).push(item)
    }
  }
  return out
}

const TAGS = [
  ['transfers', /\b(transfers?|signs?|signing|signed|bids?|loan|fee|£|€|\$|deal|move|moves|target|swoop|release clause|contract|extension|renew|joins?|agree|talks|linked|medical)\b/i],
  ['manager', /\b(manager|head coach|coach|boss|sack(ed|ing)?|appoint(ed|s|ment)?|interim|dismiss(ed)?|resign(s|ed|ation)?|caretaker|tactics?)\b/i],
  ['injuries', /\b(injur(y|ies|ed)|ruled out|sidelined|fitness|hamstring|knee|ankle|surgery|setback|return(s)? from|doubt)\b/i],
  ['matches', /\b(vs?\.?|beat|beats|draw|drew|win|wins|won|defeat|lose|loses|lost|score[ds]?|goals?|preview|report|player ratings|line-?ups?|kick-?off|highlights|stun|thrash)\b/i],
]

export function classifyHeadline(title) {
  for (const [tag, re] of TAGS) if (re.test(title)) return tag
  return 'other'
}

export function mergeTeamNews(lists, { now = Date.now(), maxAgeDays = 21, limit = 25 } = {}) {
  const cutoff = now - maxAgeDays * 86400000
  const seen = new Set()
  const out = []
  for (const item of lists.flat().sort((a, b) => b.published.localeCompare(a.published))) {
    const key = item.title.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
    if (seen.has(item.link) || seen.has(key)) continue
    const t = Date.parse(item.published)
    if (t < cutoff || t > now + 3600000) continue
    seen.add(item.link)
    seen.add(key)
    out.push({ ...item, tag: item.tag || classifyHeadline(item.title) })
    if (out.length >= limit) break
  }
  return out
}

const POSITION_GROUPS = [
  ['Goalkeepers', /goal/i],
  ['Defenders', /back|defen[cs]e|defender/i],
  ['Midfielders', /midfield/i],
  ['Forwards', /wing|forward|offen[cs]e|striker|attack/i],
]

export function positionGroup(position) {
  for (const [group, re] of POSITION_GROUPS) if (re.test(position || '')) return group
  return 'Squad'
}

// Raw football-data.org team (from /competitions/{code}/teams) → stored detail.
export function trimTeamDetail(t, compCode, national) {
  return {
    id: t.id,
    name: t.name,
    short: t.shortName || t.name,
    tla: t.tla || '',
    country: t.area?.name || '',
    national,
    founded: t.founded ?? null,
    venue: t.venue || null,
    website: t.website || null,
    colors: parseColors(t.clubColors),
    clubColors: t.clubColors || null,
    comps: [compCode],
    coach: t.coach?.name
      ? {
          name: t.coach.name,
          nationality: t.coach.nationality || null,
          since: t.coach.contract?.start || null,
          until: t.coach.contract?.until || null,
        }
      : null,
    squad: (t.squad || []).map((p) => ({
      name: p.name,
      position: p.position || null,
      group: positionGroup(p.position),
      nationality: p.nationality || null,
      dateOfBirth: p.dateOfBirth || null,
    })),
  }
}

// Merge per-competition team lists into one map keyed by team id, assigning
// unique, stable slugs.
export function buildTeams(listsByComp, nationalComps = ['WC', 'EC']) {
  const byId = new Map()
  for (const [code, resp] of Object.entries(listsByComp)) {
    for (const t of resp?.teams || []) {
      if (!t?.id || !t.name) continue
      if (byId.has(t.id)) {
        const existing = byId.get(t.id)
        if (!existing.comps.includes(code)) existing.comps.push(code)
        if (!existing.squad.length && t.squad?.length) Object.assign(existing, { ...trimTeamDetail(t, code, existing.national), comps: existing.comps })
      } else {
        byId.set(t.id, trimTeamDetail(t, code, nationalComps.includes(code)))
      }
    }
  }
  const taken = new Set()
  const teams = [...byId.values()].sort((a, b) => a.name.localeCompare(b.name))
  for (const t of teams) {
    let slug = slugify(t.national ? t.name : t.short) || `team-${t.id}`
    if (taken.has(slug)) slug = slugify(t.name)
    if (taken.has(slug)) slug = `${slug}-${t.id}`
    taken.add(slug)
    t.slug = slug
  }
  return teams
}

// Compact list shipped with every page (for the picker and header).
export function teamIndex(teams) {
  return teams.map((t) => ({
    slug: t.slug,
    id: t.id,
    name: t.name,
    short: t.short,
    tla: t.tla,
    country: t.country,
    national: t.national,
    comps: t.comps,
    colors: t.colors,
  }))
}

export function trimSeasonMatches(respByComp) {
  const out = []
  for (const resp of Object.values(respByComp)) for (const m of resp?.matches || []) out.push(trimMatch(m))
  return out
}

// Season fixtures overlaid with the fresher 15-minute window, by match id.
export function mergeMatches(season, recent) {
  const byId = new Map(season.map((m) => [m.id, m]))
  for (const m of recent) byId.set(m.id, m)
  return [...byId.values()].sort((a, b) => a.utcDate.localeCompare(b.utcDate) || a.id - b.id)
}

export function teamMatches(matches, teamId) {
  return matches.filter((m) => m.home.id === teamId || m.away.id === teamId)
}

// Pick which teams to refresh news for this run: never-fetched first, then oldest.
export function pickTeamsForNews(teams, newsState, count) {
  return [...teams]
    .sort((a, b) => (newsState[a.slug]?.fetchedAt || '').localeCompare(newsState[b.slug]?.fetchedAt || ''))
    .slice(0, count)
}
