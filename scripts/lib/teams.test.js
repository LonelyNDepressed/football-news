import { describe, expect, it } from 'vitest'
import {
  buildTeams,
  classifyHeadline,
  mergeMatches,
  mergeTeamNews,
  newsQuery,
  parseColors,
  pickTeamsForNews,
  positionGroup,
  slugify,
  tagHeadlines,
  teamMatches,
} from './teams.js'
import { parseFeed } from './transform.js'
import { teamPageData } from './teamPages.js'

const raw = (id, name, shortName, extra = {}) => ({ id, name, shortName, tla: shortName.slice(0, 3).toUpperCase(), area: { name: 'Italy' }, clubColors: 'Red / Black', ...extra })

describe('team list', () => {
  it('merges teams across competitions and gives each a unique slug', () => {
    const teams = buildTeams({
      SA: { teams: [raw(98, 'AC Milan', 'Milan', { coach: { name: 'A Coach', contract: { start: '2025-07', until: '2027-06' } }, squad: [{ name: 'Keeper One', position: 'Goalkeeper' }] }), raw(108, 'FC Internazionale Milano', 'Inter')] },
      CL: { teams: [raw(98, 'AC Milan', 'Milan')] },
      WC: { teams: [{ id: 770, name: 'England', shortName: 'England', tla: 'ENG', area: { name: 'England' } }] },
    })
    const milan = teams.find((t) => t.id === 98)
    expect(milan.comps).toEqual(['SA', 'CL'])
    expect(milan.slug).toBe('milan')
    expect(milan.coach).toMatchObject({ name: 'A Coach', since: '2025-07', until: '2027-06' })
    expect(milan.squad[0].group).toBe('Goalkeepers')
    expect(teams.find((t) => t.id === 770)).toMatchObject({ national: true, slug: 'england' })
    expect(new Set(teams.map((t) => t.slug)).size).toBe(teams.length)
  })

  it('resolves slug collisions', () => {
    const teams = buildTeams({ PD: { teams: [raw(1, 'Club A Madrid', 'Atlético')] }, BSA: { teams: [raw(2, 'Clube Atlético Mineiro', 'Atlético')] } })
    expect(teams.map((t) => t.slug).sort()).toEqual(['atletico', 'clube-atletico-mineiro'])
  })

  it('slugifies accents and symbols', () => {
    expect(slugify('Barça')).toBe('barca')
    expect(slugify("Borussia M'gladbach")).toBe('borussia-m-gladbach')
    expect(slugify('Brighton & Hove Albion')).toBe('brighton-and-hove-albion')
  })
})

describe('club colours', () => {
  it('parses colours and keeps banners readable', () => {
    expect(parseColors('Red / White')).toEqual({ primary: '#d0021b', secondary: '#ffffff', onPrimary: '#ffffff' })
    // A white-first club swaps so the banner is the darker colour.
    expect(parseColors('White / Navy Blue').primary).toBe('#14254d')
    expect(parseColors('Yellow / Black').onPrimary).toBe('#141921')
    expect(parseColors(null).primary).toBe('#126a46')
    expect(parseColors('Claret / Sky Blue').primary).toBe('#7a263a')
  })
})

describe('team news', () => {
  it('builds sensible search queries', () => {
    expect(newsQuery({ short: 'Inter', name: 'FC Internazionale Milano' })).toBe('"Inter Milan" football')
    expect(newsQuery({ short: 'Arsenal', name: 'Arsenal FC' })).toBe('"Arsenal" football')
    expect(newsQuery({ short: 'England', name: 'England', national: true })).toBe('"England" national football team')
  })

  it('classifies headlines', () => {
    expect(classifyHeadline('Arsenal agree £60m deal for striker')).toBe('transfers')
    expect(classifyHeadline('Club sack manager after five straight defeats')).toBe('manager')
    expect(classifyHeadline('Captain ruled out for six weeks with hamstring injury')).toBe('injuries')
    expect(classifyHeadline('Chelsea 2-1 Spurs: player ratings')).toBe('matches')
    expect(classifyHeadline('Fans plan tribute for club legend')).toBe('other')
  })

  it('tags general headlines to the right clubs without confusing Milan and Inter', () => {
    const teams = buildTeams({ SA: { teams: [raw(98, 'AC Milan', 'Milan'), raw(108, 'FC Internazionale Milano', 'Inter')] }, WC: { teams: [{ id: 1, name: 'Italy', shortName: 'Italy', area: {} }] } })
    const news = [
      { title: 'Inter Milan close on deal for defender', link: 'a', published: '2026-12-10T10:00:00Z' },
      { title: 'AC Milan held at home', link: 'b', published: '2026-12-10T09:00:00Z' },
      { title: 'Italy squad named for friendlies', link: 'c', published: '2026-12-10T08:00:00Z' },
    ]
    const tagged = tagHeadlines(news, teams)
    expect(tagged.inter.map((n) => n.link)).toEqual(['a'])
    expect(tagged.milan.map((n) => n.link)).toEqual(['b'])
    expect(tagged.italy).toBeUndefined()
  })

  it('parses Google News items, taking the publisher from <source>', () => {
    const xml = `<rss><channel><item><title>Arsenal agree deal for winger - The Athletic</title><link>https://news.google.com/rss/articles/x</link><pubDate>Thu, 10 Dec 2026 09:00:00 GMT</pubDate><source url="https://theathletic.com">The Athletic</source></item></channel></rss>`
    expect(parseFeed(xml, 'Google News')).toEqual([
      { title: 'Arsenal agree deal for winger', link: 'https://news.google.com/rss/articles/x', source: 'The Athletic', published: '2026-12-10T09:00:00.000Z' },
    ])
  })

  it('merges team news newest first with tags, dropping duplicates and stale stories', () => {
    const now = Date.parse('2026-12-11T12:00:00Z')
    const a = { title: 'Arsenal agree deal for winger', link: '1', source: 'X', published: '2026-12-11T10:00:00Z' }
    const dup = { ...a, link: '2', source: 'Y' }
    const old = { title: 'Old', link: '3', source: 'X', published: '2026-10-01T10:00:00Z' }
    const out = mergeTeamNews([[a, old], [dup]], { now })
    expect(out).toHaveLength(1)
    expect(out[0].tag).toBe('transfers')
  })

  it('refreshes never-fetched teams first, then the stalest', () => {
    const teams = [{ slug: 'a' }, { slug: 'b' }, { slug: 'c' }]
    const state = { a: { fetchedAt: '2026-12-11T10:00:00Z' }, b: { fetchedAt: '2026-12-11T08:00:00Z' } }
    expect(pickTeamsForNews(teams, state, 2).map((t) => t.slug)).toEqual(['c', 'b'])
  })
})

describe('team pages', () => {
  const m = (id, homeId, awayId, status, utcDate) => ({ id, utcDate, status, comp: 'SA', home: { id: homeId, name: 'H' }, away: { id: awayId, name: 'A' }, score: { home: null, away: null } })

  it('overlays fresher window matches on the season and filters per team', () => {
    const season = [m(1, 98, 108, 'TIMED', '2026-12-10T19:45:00Z'), m(2, 5, 6, 'TIMED', '2026-12-12T19:45:00Z')]
    const recent = [{ ...m(1, 98, 108, 'FINISHED', '2026-12-10T19:45:00Z'), score: { home: 1, away: 1 } }]
    const merged = mergeMatches(season, recent)
    expect(merged.find((x) => x.id === 1).status).toBe('FINISHED')
    expect(teamMatches(merged, 108).map((x) => x.id)).toEqual([1])
  })

  it('builds one data file per team', () => {
    const teams = buildTeams({ SA: { teams: [raw(98, 'AC Milan', 'Milan')] } })
    const data = teamPageData(
      { teamsCache: { teams, seasonMatches: [m(1, 98, 108, 'TIMED', '2026-12-10T19:45:00Z')] }, teamNews: { teams: { milan: { fetchedAt: 'x', items: [{ title: 't' }] } } } },
      [],
    )
    expect(data.milan.matches).toHaveLength(1)
    expect(data.milan.news).toHaveLength(1)
    expect(data.milan.team.short).toBe('Milan')
  })

  it('groups squad positions', () => {
    expect(positionGroup('Centre-Back')).toBe('Defenders')
    expect(positionGroup('Defensive Midfield')).toBe('Midfielders')
    expect(positionGroup('Left Winger')).toBe('Forwards')
    expect(positionGroup('Offence')).toBe('Forwards')
    expect(positionGroup(null)).toBe('Squad')
  })
})
