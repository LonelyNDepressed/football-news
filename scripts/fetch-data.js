// Builds src/data/live.generated.json from football-data.org and the news feeds.
//
//   FOOTBALL_DATA_TOKEN=... node scripts/fetch-data.js   real data
//   node scripts/fetch-data.js --sample                   clearly-labelled sample data for local design work
//
// Any section that fails to fetch falls back to the last snapshot the live site
// published (SITE_URL/data/live.json), so a flaky API never blanks the site.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { COMPETITIONS } from '../src/data/competitions.js'
import { NEWS_SOURCES } from '../src/data/newsSources.js'
import { emptySnapshot, mergeNews, parseFeed, trimMatches, trimScorers, trimStandings } from './lib/transform.js'
import { sampleSnapshot } from './lib/sample.js'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const OUT = path.join(root, 'src/data/live.generated.json')
const API = process.env.FOOTBALL_DATA_API || 'https://api.football-data.org/v4'
const TOKEN = process.env.FOOTBALL_DATA_TOKEN || ''
const SITE_URL = (process.env.SITE_URL || '').replace(/\/$/, '')
const MIN_GAP_MS = Number(process.env.FOOTBALL_DATA_MIN_GAP_MS) || 6500 // free tier: 10 requests per minute
const report = []

function write(snapshot) {
  fs.writeFileSync(OUT, JSON.stringify(snapshot))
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

async function previousSnapshot() {
  if (!SITE_URL) return null
  try {
    const res = await fetch(`${SITE_URL}/data/live.json`, { signal: AbortSignal.timeout(15000) })
    if (!res.ok) return null
    const snap = await res.json()
    return snap.sample ? null : snap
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
        const res = await fetch(s.url, {
          headers: { 'User-Agent': 'Mozilla/5.0 (compatible; FootballSiteBot/1.0)' },
          signal: AbortSignal.timeout(15000),
        })
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const items = parseFeed(await res.text(), s.name)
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

async function main() {
  if (process.argv.includes('--sample')) {
    write(sampleSnapshot(new Date()))
    console.log(`Wrote SAMPLE data to ${path.relative(root, OUT)} (not real results).`)
    return
  }

  const prev = (await previousSnapshot()) || emptySnapshot()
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

  snap.generatedAt = new Date().toISOString()
  write(snap)

  const summary = [
    `### Live data — ${snap.generatedAt}`,
    ...report,
    '',
    `Matches: ${snap.matches.length} · Tables: ${Object.keys(snap.standings).length} · Scorer lists: ${Object.keys(snap.scorers).length} · Headlines: ${snap.news.length}`,
  ].join('\n')
  console.log(summary)
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary + '\n')
}

main().catch((err) => {
  // Never block a deploy because of data: ship whatever we have.
  console.error('Data fetch crashed:', err)
  if (!fs.existsSync(OUT)) write(emptySnapshot())
})
