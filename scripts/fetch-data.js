// Builds src/data/live.generated.json from football-data.org and the news feeds.
//
//   FOOTBALL_DATA_TOKEN=... node scripts/fetch-data.js   real data
//   node scripts/fetch-data.js --sample                   clearly-labelled sample data for local design work
//
// Any section that fails to fetch falls back to the last data the live site
// published (SITE_URL/data/*.json), so a flaky API never blanks the site.
//
// Team hubs: team lists (with manager + squad) and full-season fixtures are
// refreshed once a day; team news rotates through TEAM_NEWS_PER_RUN teams per run.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { COMPETITIONS } from '../src/data/competitions.js'
import { NEWS_SOURCES } from '../src/data/newsSources.js'
import { emptySnapshot, mergeNews, parseFeed, trimMatches, trimScorers, trimStandings } from './lib/transform.js'
import { sampleData } from './lib/sample.js'
import {
  buildTeams,
  mergeTeamNews,
  newsQuery,
  pickTeamsForNews,
  tagHeadlines,
  teamIndex,
  trimSeasonMatches,
} from './lib/teams.js'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const OUT = path.join(root, 'src/data/live.generated.json')
const CACHE_DIR = path.join(root, '.cache')
const TEAMS_CACHE = path.join(CACHE_DIR, 'teams-cache.json')
const TEAM_NEWS_CACHE = path.join(CACHE_DIR, 'team-news.json')
const TEAMS_MAX_AGE_MS = 20 * 3600000
const TEAM_NEWS_PER_RUN = Number(process.env.TEAM_NEWS_PER_RUN) || 40
const TEAM_NEWS_URL = (q) =>
  `https://news.google.com/rss/search?q=${encodeURIComponent(`${q} when:14d`)}&hl=en-GB&gl=GB&ceid=GB:en`
const API = process.env.FOOTBALL_DATA_API || 'https://api.football-data.org/v4'
const TOKEN = process.env.FOOTBALL_DATA_TOKEN || ''
const SITE_URL = (process.env.SITE_URL || '').replace(/\/$/, '')
const MIN_GAP_MS = Number(process.env.FOOTBALL_DATA_MIN_GAP_MS) || 6500 // free tier: 10 requests per minute
const report = []

function write(snapshot) {
  fs.writeFileSync(OUT, JSON.stringify(snapshot))
}

function writeCache(file, data) {
  fs.mkdirSync(CACHE_DIR, { recursive: true })
  fs.writeFileSync(file, JSON.stringify(data))
}

function isoDate(d) {
  return d.toISOString().slice(0, 10)
}

let lastCall = 0
async function api(pathname) {
  const wait = lastCall + MIN_GAP_MS - Date.now()
  if (wait > 0) await new Promise((r) => setTimeout(r, wait))
  for (let attempt = 1; attempt <= 3; attempt++) {
    lastCall = Date.now()
    const res = await fetch(API + pathname, { headers: { 'X-Auth-Token': TOKEN } })
    if (res.status === 429) {
      const reset = Number(res.headers.get('x-requestcounter-reset')) || 60
      await new Promise((r) => setTimeout(r, (reset + 1) * 1000))
      continue
    }
    if (!res.ok) throw new Error(`${pathname} → HTTP ${res.status}`)
    return res.json()
  }
  throw new Error(`${pathname} → rate limited 3 times`)
}

async function previous(file) {
  if (!SITE_URL) return null
  try {
    const res = await fetch(`${SITE_URL}/data/${file}`, { signal: AbortSignal.timeout(30000) })
    if (!res.ok) return null
    const data = await res.json()
    return data.sample ? null : data
  } catch {
    return null
  }
}

async function section(name, prev, fn) {
  try {
    const value = await fn(prev?.value)
    report.push(`✅ ${name}`)
    return { value, updated: new Date().toISOString() }
  } catch (err) {
    report.push(`⚠️ ${name}: ${err.message}${prev?.value != null ? ' — kept previous data' : ''}`)
    return prev?.value != null ? prev : null
  }
}

async function fetchMatches() {
  const now = new Date()
  const from = new Date(now.getTime() - 3 * 86400000)
  const to = new Date(now.getTime() + 6 * 86400000)
  const data = await api(`/matches?dateFrom=${isoDate(from)}&dateTo=${isoDate(to)}`)
  return trimMatches(data, COMPETITIONS.map((c) => c.code))
}

async function fetchPerCompetition(flag, endpoint, transform, prev = {}) {
  const out = {}
  const errors = []
  let fresh = 0
  for (const c of COMPETITIONS.filter((x) => x[flag])) {
    try {
      out[c.code] = transform(await api(`/competitions/${c.code}/${endpoint}`))
      fresh++
    } catch (err) {
      if (prev?.[c.code]) out[c.code] = prev[c.code]
      errors.push(`${c.code}: ${err.message}${prev?.[c.code] ? ' (kept previous)' : ''}`)
    }
  }
  if (fresh === 0) throw new Error(errors.join('; ') || 'no competitions')
  if (errors.length) report.push(`   partial ${endpoint}: ${errors.join('; ')}`)
  return out
}

async function fetchNews() {
  const lists = await Promise.all(
    NEWS_SOURCES.map(async (s) => {
      try {
        const items = await fetchFeed(s.url, s.name)
        report.push(`   ${s.name}: ${items.length} headlines`)
        return items
      } catch (err) {
        report.push(`   ${s.name}: failed (${err.message})`)
        return []
      }
    }),
  )
  const merged = mergeNews(lists)
  if (merged.length === 0) throw new Error('no headlines from any feed')
  return merged
}

async function fetchFeed(url, source) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; FootballSiteBot/1.0)' },
    signal: AbortSignal.timeout(15000),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return parseFeed(await res.text(), source)
}

// Team lists (manager + squad) and every match of the season, once a day.
async function refreshTeams(prevCache) {
  const fresh = prevCache?.fetchedAt && Date.now() - Date.parse(prevCache.fetchedAt) < TEAMS_MAX_AGE_MS
  if (fresh || !TOKEN) {
    report.push(fresh ? '✅ teams: cached (refreshes daily)' : '⚠️ teams: FOOTBALL_DATA_TOKEN not set — kept previous data')
    return prevCache
  }
  const lists = {}
  const seasons = {}
  const errors = []
  for (const c of COMPETITIONS) {
    try {
      lists[c.code] = await api(`/competitions/${c.code}/teams`)
    } catch (err) {
      errors.push(`${c.code} teams: ${err.message}`)
    }
    try {
      seasons[c.code] = await api(`/competitions/${c.code}/matches`)
    } catch (err) {
      errors.push(`${c.code} matches: ${err.message}`)
    }
  }
  if (!Object.keys(lists).length) {
    report.push(`⚠️ teams: ${errors.join('; ')} — kept previous data`)
    return prevCache
  }
  const teams = buildTeams(lists)
  let seasonMatches = trimSeasonMatches(seasons)
  // A competition that failed today keeps yesterday's fixtures.
  const failed = COMPETITIONS.filter((c) => !seasons[c.code]).map((c) => c.code)
  if (prevCache?.seasonMatches) seasonMatches = seasonMatches.concat(prevCache.seasonMatches.filter((m) => failed.includes(m.comp)))
  report.push(`✅ teams: ${teams.length} teams, ${seasonMatches.length} season matches${errors.length ? ` (partial: ${errors.join('; ')})` : ''}`)
  return { fetchedAt: new Date().toISOString(), teams, seasonMatches }
}

async function refreshTeamNews(teams, prevNews, generalNews) {
  const state = { ...(prevNews?.teams || {}) }
  const tagged = tagHeadlines(generalNews, teams)
  const batch = pickTeamsForNews(teams, state, TEAM_NEWS_PER_RUN)
  const fetched = {}
  let ok = 0
  let failed = 0
  for (let i = 0; i < batch.length; i += 4) {
    await Promise.all(
      batch.slice(i, i + 4).map(async (t) => {
        try {
          fetched[t.slug] = await fetchFeed(TEAM_NEWS_URL(newsQuery(t)), 'Google News')
          ok++
        } catch {
          failed++
        }
      }),
    )
    await new Promise((r) => setTimeout(r, 750))
  }
  const now = new Date().toISOString()
  for (const t of teams) {
    const prevItems = state[t.slug]?.items || []
    const items = mergeTeamNews([prevItems, fetched[t.slug] || [], tagged[t.slug] || []])
    state[t.slug] = { fetchedAt: fetched[t.slug] ? now : state[t.slug]?.fetchedAt || null, items }
  }
  const withNews = teams.filter((t) => state[t.slug].items.length).length
  report.push(`✅ team news: refreshed ${ok}/${batch.length} teams this run${failed ? `, ${failed} failed` : ''} · ${withNews}/${teams.length} teams have headlines`)
  return { teams: state }
}

async function main() {
  if (process.argv.includes('--sample')) {
    const { snapshot, teamsCache, teamNews } = sampleData(new Date())
    write(snapshot)
    writeCache(TEAMS_CACHE, teamsCache)
    writeCache(TEAM_NEWS_CACHE, teamNews)
    console.log(`Wrote SAMPLE data to ${path.relative(root, OUT)} and .cache/ (not real results).`)
    return
  }

  const [prevSnap, prevTeams, prevTeamNews] = await Promise.all([
    previous('live.json'),
    previous('teams-cache.json'),
    previous('team-news.json'),
  ])
  const prev = prevSnap || emptySnapshot()
  const prevSection = (key) => ({ value: prev[key], updated: prev.updated?.[key] ?? null })
  const snap = emptySnapshot()

  const sections = {
    matches: () => fetchMatches(),
    standings: (prev) => fetchPerCompetition('table', 'standings', trimStandings, prev),
    scorers: (prev) => fetchPerCompetition('scorers', 'scorers?limit=10', trimScorers, prev),
  }
  for (const [key, fn] of Object.entries(sections)) {
    const result = TOKEN
      ? await section(key, prevSection(key), fn)
      : (report.push(`⚠️ ${key}: FOOTBALL_DATA_TOKEN not set — kept previous data`), prevSection(key))
    if (result?.value != null) {
      snap[key] = result.value
      snap.updated[key] = result.updated
    }
  }
  const news = await section('news', prevSection('news'), fetchNews)
  if (news?.value) {
    snap.news = news.value
    snap.updated.news = news.updated
  }

  let teamsCache = null
  try {
    teamsCache = await refreshTeams(prevTeams)
  } catch (err) {
    report.push(`⚠️ teams crashed: ${err.message}`)
    teamsCache = prevTeams
  }
  const teams = teamsCache?.teams || []
  snap.teams = teamIndex(teams)
  if (teamsCache) writeCache(TEAMS_CACHE, teamsCache)
  if (teams.length) {
    try {
      writeCache(TEAM_NEWS_CACHE, await refreshTeamNews(teams, prevTeamNews, snap.news))
    } catch (err) {
      report.push(`⚠️ team news crashed: ${err.message}`)
      if (prevTeamNews) writeCache(TEAM_NEWS_CACHE, prevTeamNews)
    }
  }

  snap.generatedAt = new Date().toISOString()
  write(snap)

  const summary = [
    `### Live data — ${snap.generatedAt}`,
    ...report,
    '',
    `Matches: ${snap.matches.length} · Tables: ${Object.keys(snap.standings).length} · Scorer lists: ${Object.keys(snap.scorers).length} · Headlines: ${snap.news.length} · Teams: ${snap.teams.length}`,
  ].join('\n')
  console.log(summary)
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary + '\n')
}

main().catch((err) => {
  // Never block a deploy because of data: ship whatever we have.
  console.error('Data fetch crashed:', err)
  if (!fs.existsSync(OUT)) write(emptySnapshot())
})
