import { describe, expect, it } from 'vitest'
import { mergeNews, parseFeed, trimMatches, trimScorers, trimStandings } from './transform.js'

const team = (name, tla) => ({ id: 1, name: `${name} FC`, shortName: name, tla, crest: 'x.png' })

describe('football-data.org transforms', () => {
  it('trims matches, keeps only tracked competitions, and sorts by kick-off', () => {
    const resp = {
      matches: [
        {
          id: 2,
          utcDate: '2026-12-12T15:00:00Z',
          status: 'TIMED',
          matchday: 16,
          competition: { code: 'PL' },
          homeTeam: team('Arsenal', 'ARS'),
          awayTeam: team('Chelsea', 'CHE'),
          score: { winner: null, fullTime: { home: null, away: null } },
        },
        {
          id: 1,
          utcDate: '2026-12-10T20:00:00Z',
          status: 'FINISHED',
          competition: { code: 'PL' },
          homeTeam: team('Spurs', 'TOT'),
          awayTeam: { id: 9, name: 'Brighton & Hove Albion', shortName: null, tla: 'BHA' },
          score: { winner: 'AWAY_TEAM', fullTime: { home: 0, away: 2 } },
        },
        { id: 3, utcDate: '2026-12-11T20:00:00Z', status: 'FINISHED', competition: { code: 'XX' }, homeTeam: team('A', 'A'), awayTeam: team('B', 'B'), score: {} },
      ],
    }
    const out = trimMatches(resp, ['PL'])
    expect(out.map((m) => m.id)).toEqual([1, 2])
    expect(out[0]).toMatchObject({
      comp: 'PL',
      status: 'FINISHED',
      home: { name: 'Spurs', tla: 'TOT' },
      away: { name: 'Brighton & Hove Albion', tla: 'BHA' },
      score: { home: 0, away: 2 },
      winner: 'AWAY_TEAM',
    })
    expect(out[1].score).toEqual({ home: null, away: null })
  })

  it('keeps only TOTAL standings and parses form', () => {
    const out = trimStandings({
      season: { startDate: '2026-08-15', endDate: '2027-05-23', currentMatchday: 16 },
      standings: [
        { type: 'HOME', table: [] },
        {
          type: 'TOTAL',
          group: null,
          table: [
            { position: 1, team: team('Arsenal', 'ARS'), playedGames: 15, form: 'W,W,D,L,W', won: 11, draw: 3, lost: 1, points: 36, goalsFor: 30, goalsAgainst: 9, goalDifference: 21 },
          ],
        },
      ],
    })
    expect(out.season.currentMatchday).toBe(16)
    expect(out.groups).toHaveLength(1)
    expect(out.groups[0].rows[0]).toMatchObject({ pos: 1, points: 36, gd: 21, form: ['W', 'W', 'D', 'L', 'W'] })
  })

  it('trims scorers and tolerates missing assists', () => {
    const out = trimScorers({ scorers: [{ player: { name: 'A Striker' }, team: team('Arsenal', 'ARS'), goals: 12, assists: null }] })
    expect(out[0]).toMatchObject({ player: 'A Striker', goals: 12, assists: null, team: { tla: 'ARS' } })
  })
})

describe('news feeds', () => {
  const rss = `<?xml version="1.0"?><rss><channel>
    <item><title><![CDATA[Late winner &amp; drama at <b>Anfield</b>]]></title><link>https://example.com/a</link><pubDate>Wed, 10 Dec 2026 21:00:00 GMT</pubDate><description>ignored</description></item>
    <item><title>No link</title><pubDate>Wed, 10 Dec 2026 21:00:00 GMT</pubDate></item>
    <item><title>Bad date</title><link>https://example.com/b</link><pubDate>not a date</pubDate></item>
  </channel></rss>`
  const atom = `<?xml version="1.0"?><feed><entry><title>Atom story</title><link rel="alternate" href="https://example.com/c"/><updated>2026-12-11T08:00:00Z</updated></entry></feed>`

  it('parses RSS and Atom headlines, dropping items without a link or date', () => {
    const items = parseFeed(rss, 'Source A')
    expect(items).toEqual([
      { title: 'Late winner & drama at Anfield', link: 'https://example.com/a', source: 'Source A', published: '2026-12-10T21:00:00.000Z' },
    ])
    expect(parseFeed(atom, 'Source B')[0]).toMatchObject({ title: 'Atom story', link: 'https://example.com/c' })
  })

  it('merges feeds newest first, de-duplicates, and drops stale items', () => {
    const now = Date.parse('2026-12-11T12:00:00Z')
    const a = { title: 'Same story', link: 'https://x.com/1', source: 'A', published: '2026-12-11T10:00:00.000Z' }
    const dupTitle = { ...a, link: 'https://y.com/1', source: 'B', published: '2026-12-11T09:00:00.000Z' }
    const old = { title: 'Old', link: 'https://x.com/old', source: 'A', published: '2026-11-01T10:00:00.000Z' }
    const newer = { title: 'Newer', link: 'https://x.com/2', source: 'B', published: '2026-12-11T11:00:00.000Z' }
    expect(mergeNews([[a, old], [dupTitle, newer]], { now }).map((i) => i.title)).toEqual(['Newer', 'Same story'])
  })
})
