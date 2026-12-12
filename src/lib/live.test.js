import { describe, expect, it } from 'vitest'
import { groupByDay, latestResults, nextFixtures, relativeTime, seasonLabel, statusLabel } from './live.js'
import { buildDailyPost, compsWith } from './dataPosts.js'
import { sampleData } from '../../scripts/lib/sample.js'

const m = (id, comp, utcDate, status, score = [null, null], winner = null) => ({
  id,
  comp,
  utcDate,
  status,
  home: { name: `Home${id}`, full: `Home${id}`, tla: 'HOM' },
  away: { name: `Away${id}`, full: `Away${id}`, tla: 'AWY' },
  score: { home: score[0], away: score[1] },
  winner,
})

describe('live helpers', () => {
  const matches = [
    m(1, 'CL', '2026-12-10T20:00:00Z', 'FINISHED', [2, 1], 'HOME_TEAM'),
    m(2, 'PL', '2026-12-10T20:00:00Z', 'FINISHED', [0, 0], 'DRAW'),
    m(3, 'PL', '2026-12-11T23:30:00Z', 'TIMED'),
    m(4, 'PL', '2026-12-12T15:00:00Z', 'IN_PLAY', [1, 0]),
  ]

  it('groups by day in the given time zone, competitions in site order', () => {
    const utc = groupByDay(matches, 'UTC')
    expect(utc.map((d) => d.key)).toEqual(['2026-12-10', '2026-12-11', '2026-12-12'])
    expect(utc[0].comps.map((c) => c.code)).toEqual(['PL', 'CL'])
    // 23:30 UTC on the 11th is already the 12th in Paris.
    expect(groupByDay(matches, 'Europe/Paris').map((d) => d.key)).toEqual(['2026-12-10', '2026-12-12'])
  })

  it('finds latest results and next fixtures', () => {
    expect(latestResults(matches, 5).map((x) => x.id)).toEqual([1, 2])
    expect(nextFixtures(matches, 5).map((x) => x.id)).toEqual([3, 4])
    expect(latestResults(matches, 5, ['CL']).map((x) => x.id)).toEqual([1])
  })

  it('labels statuses', () => {
    expect(statusLabel(matches[0])).toBe('FT')
    expect(statusLabel(matches[3])).toBe('LIVE')
    expect(statusLabel({ status: 'PAUSED' })).toBe('HT')
    expect(statusLabel({ status: 'POSTPONED' })).toBe('PPD')
    expect(statusLabel(matches[2])).toBeNull()
  })

  it('formats season and relative time', () => {
    expect(seasonLabel({ season: { start: '2026-08-15', end: '2027-05-23' } })).toBe('2026/27')
    expect(seasonLabel({ season: { start: '2026-06-11', end: '2026-07-19' } })).toBe('2026')
    const now = Date.parse('2026-12-11T12:00:00Z')
    expect(relativeTime('2026-12-11T11:48:00Z', now)).toBe('12 min ago')
    expect(relativeTime('2026-12-11T09:00:00Z', now)).toBe('3 hrs ago')
  })
})

describe('daily Instagram posts', () => {
  const snap = sampleData(new Date('2026-12-11T12:00:00Z')).snapshot

  it('builds results, fixtures, table, and scorer carousels from a snapshot', () => {
    for (const type of ['results', 'fixtures']) {
      const post = buildDailyPost(type, snap)
      expect(post.slides[0].type).toBe('cover')
      expect(post.slides.at(-1).type).toBe('cta')
      for (const s of post.slides.filter((x) => x.type === 'matches')) expect(s.matches.length).toBeLessThanOrEqual(7)
      expect(post.caption.length).toBeLessThanOrEqual(2200)
    }
    const table = buildDailyPost('table', snap, { comp: 'PL' })
    expect(table.slides.filter((s) => s.type === 'rows')).toHaveLength(2)
    expect(table.slides[1].stat).toBe(String(snap.standings.PL.groups[0].rows[0].points))
    const scorers = buildDailyPost('scorers', snap, { comp: 'PL' })
    expect(scorers.slides.find((s) => s.type === 'rows').rows).toHaveLength(10)
  })

  it('results only include finished matches from a single day', () => {
    const post = buildDailyPost('results', snap)
    const scores = post.slides.filter((s) => s.type === 'matches').flatMap((s) => s.matches.map((x) => x.center))
    for (const sc of scores) expect(sc).toMatch(/^\d+–\d+$/)
  })

  it('returns null when there is no data', () => {
    const empty = { matches: [], standings: {}, scorers: {}, news: [] }
    for (const t of ['results', 'fixtures', 'table', 'scorers']) expect(buildDailyPost(t, empty)).toBeNull()
    expect(compsWith('table', empty)).toEqual([])
  })
})
