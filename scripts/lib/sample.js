// Fictional data shaped exactly like the real thing, for designing pages without
// an API key. Everything carries `sample: true`, which makes the site show a
// "sample data" banner. Team names are real; scores, squads, managers and
// headlines are invented.
import { emptySnapshot } from './transform.js'
import { buildTeams, mergeTeamNews, teamIndex } from './teams.js'

const LEAGUES = {
  PL: ['Arsenal', 'Liverpool', 'Man City', 'Chelsea', 'Newcastle', 'Aston Villa', 'Tottenham', 'Man United', 'Brighton Hove', 'West Ham', 'Brentford', 'Fulham', 'Crystal Palace', 'Bournemouth', 'Everton', 'Wolverhampton', 'Nottingham', 'Leeds United', 'Burnley', 'Sunderland'],
  PD: ['Barça', 'Real Madrid', 'Atleti', 'Athletic', 'Villarreal', 'Real Betis', 'Real Sociedad', 'Sevilla', 'Valencia', 'Girona', 'Celta', 'Osasuna', 'Mallorca', 'Getafe', 'Rayo Vallecano', 'Espanyol', 'Alavés', 'Elche', 'Levante', 'Real Oviedo'],
  SA: ['Inter', 'Napoli', 'Juventus', 'Milan', 'Atalanta', 'Roma', 'Lazio', 'Bologna', 'Fiorentina', 'Como', 'Torino', 'Udinese', 'Genoa', 'Cagliari', 'Parma', 'Lecce', 'Verona', 'Sassuolo', 'Cremonese', 'Pisa'],
  BL1: ['Bayern', 'Leverkusen', 'Dortmund', 'RB Leipzig', 'Frankfurt', 'Stuttgart', 'Freiburg', 'Wolfsburg', "M'gladbach", 'Mainz', 'Union Berlin', 'Werder Bremen', 'Augsburg', 'Hoffenheim', 'Köln', 'Hamburg', 'Heidenheim', 'St. Pauli'],
  FL1: ['PSG', 'Marseille', 'Monaco', 'Lille', 'Lyon', 'Nice', 'Lens', 'Rennes', 'Strasbourg', 'Toulouse', 'Brest', 'Nantes', 'Auxerre', 'Angers', 'Le Havre', 'Lorient', 'Metz', 'Paris FC'],
}
const COUNTRY = { PL: 'England', PD: 'Spain', SA: 'Italy', BL1: 'Germany', FL1: 'France' }
// Day offset of each league's matchday, so the sample week has results, live games and fixtures.
const DAY_OFFSET = { PL: -1, PD: -2, SA: 1, BL1: 0, FL1: 3 }
const COLORS = ['Red / White', 'Navy Blue / White', 'Claret / Sky Blue', 'Black / White', 'Blue / Yellow', 'Green / White', 'Yellow / Black', 'Purple / White']
const FIRST = ['Marco', 'Luka', 'Tomás', 'Jonah', 'Yusuf', 'Kai', 'Rafael', 'Noah', 'Elias', 'Samir', 'Theo', 'Mateo', 'Oskar', 'Idris', 'Bruno', 'Felix', 'Hugo', 'Nico']
const LAST = ['Rossetti', 'Andersen', 'Herrera', 'Becker', 'Adeyemi', 'Lindqvist', 'Moreira', 'Fischer', 'Dubois', 'Haddad', 'Novak', 'Silva', 'Keane', 'Morel', 'Varga', 'Costa', 'Brandt', 'Okafor']
const POSITIONS = ['Goalkeeper', 'Goalkeeper', 'Centre-Back', 'Centre-Back', 'Centre-Back', 'Left-Back', 'Right-Back', 'Defensive Midfield', 'Central Midfield', 'Central Midfield', 'Attacking Midfield', 'Left Winger', 'Right Winger', 'Centre-Forward', 'Centre-Forward', 'Central Midfield', 'Right-Back', 'Left Winger']
const HEADLINES = [
  ['transfers', (t) => `${t} close in on winter signing as talks enter final stage`],
  ['manager', (t) => `${t} head coach: "We have to be braver in the big games"`],
  ['injuries', (t) => `${t} handed injury boost ahead of busy festive schedule`],
  ['matches', (t) => `${t} player ratings: who stood out in a tense weekend win`],
  ['transfers', (t) => `${t} set to extend contract of academy graduate`],
  ['other', (t) => `Inside ${t}'s plans for a new training centre`],
]

function rng(seed) {
  let s = seed
  return () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296)
}

function tla(name) {
  return name.normalize('NFD').replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase()
}

export function sampleData(now) {
  const rand = rng(42)
  const pick = (list) => list[Math.floor(rand() * list.length)]
  const iso = now.toISOString()

  // Raw-API-shaped team lists so the real buildTeams() code path is exercised.
  let nextId = 1
  const lists = {}
  for (const [code, names] of Object.entries(LEAGUES)) {
    lists[code] = {
      teams: names.map((short) => ({
        id: nextId++,
        name: `${short} FC`,
        shortName: short,
        tla: tla(short),
        area: { name: COUNTRY[code] },
        founded: 1870 + Math.floor(rand() * 60),
        venue: `${short} Stadium`,
        clubColors: pick(COLORS),
        coach: { name: `${pick(FIRST)} ${pick(LAST)}`, nationality: 'Sample', contract: { start: '2025-07', until: '2028-06' } },
        squad: POSITIONS.map((position) => ({ name: `${pick(FIRST)} ${pick(LAST)}`, position, nationality: 'Sample', dateOfBirth: `${1995 + Math.floor(rand() * 10)}-0${1 + Math.floor(rand() * 9)}-15` })),
      })),
    }
  }
  const teams = buildTeams(lists)
  const teamRef = (t) => ({ id: t.id, name: t.short, full: t.name, tla: t.tla })

  // Ten weekly matchdays around today, paired with the circle method.
  const seasonMatches = []
  let matchId = 1
  for (const code of Object.keys(LEAGUES)) {
    const clubs = teams.filter((t) => t.comps.includes(code))
    const n = clubs.length
    for (let md = -6; md <= 4; md++) {
      const day = new Date(now.getTime() + (md * 7 + DAY_OFFSET[code]) * 86400000)
      const order = [clubs[0], ...clubs.slice(1).map((_, i) => clubs[1 + ((i + md + 60) % (n - 1))])]
      for (let k = 0; k < n / 2; k++) {
        // Alternate venues week to week so no club is always at home.
        const [home, away] = (md + k) % 2 ? [order[n - 1 - k], order[k]] : [order[k], order[n - 1 - k]]
        const kick = new Date(Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate(), 12 + (k % 4) * 2, k % 2 ? 30 : 0))
        const finished = kick.getTime() + 2 * 3600000 < now.getTime()
        const live = !finished && kick.getTime() < now.getTime()
        const h = Math.floor(rand() * 4)
        const a = Math.floor(rand() * 3)
        seasonMatches.push({
          id: matchId++,
          utcDate: kick.toISOString(),
          status: finished ? 'FINISHED' : live ? 'IN_PLAY' : 'TIMED',
          matchday: 15 + md,
          stage: 'REGULAR_SEASON',
          comp: code,
          home: teamRef(home),
          away: teamRef(away),
          score: finished || live ? { home: h, away: a } : { home: null, away: null },
          winner: finished ? (h > a ? 'HOME_TEAM' : h < a ? 'AWAY_TEAM' : 'DRAW') : null,
        })
      }
    }
  }
  seasonMatches.sort((a, b) => a.utcDate.localeCompare(b.utcDate) || a.id - b.id)

  const snap = emptySnapshot()
  snap.sample = true
  snap.generatedAt = iso
  snap.updated = { matches: iso, standings: iso, scorers: iso, news: iso }
  const lo = now.getTime() - 3 * 86400000
  const hi = now.getTime() + 6 * 86400000
  snap.matches = seasonMatches.filter((m) => Date.parse(m.utcDate) >= lo && Date.parse(m.utcDate) <= hi)

  for (const code of Object.keys(LEAGUES)) {
    const clubs = teams.filter((t) => t.comps.includes(code))
    const rows = clubs.map((t) => {
      const won = 2 + Math.floor(rand() * 9)
      const draw = Math.min(Math.floor(rand() * 5), 14 - won)
      const lost = 14 - won - draw
      const gf = won * 2 + draw + Math.floor(rand() * 5)
      const ga = lost * 2 + draw + Math.floor(rand() * 4)
      return { team: teamRef(t), played: 14, won, draw, lost, gf, ga, gd: gf - ga, points: won * 3 + draw, form: ['W', 'D', 'L', 'W', 'W'].sort(() => rand() - 0.5) }
    })
    rows.sort((x, y) => y.points - x.points || y.gd - x.gd || y.gf - x.gf)
    snap.standings[code] = {
      season: { start: '2026-08-15', end: '2027-05-23', currentMatchday: 15 },
      groups: [{ name: null, rows: rows.map((r, i) => ({ pos: i + 1, ...r })) }],
    }
    snap.scorers[code] = Array.from({ length: 10 }, (_, i) => {
      const club = clubs[(i * 3) % clubs.length]
      return { player: `${FIRST[i]} ${LAST[i]}`, nationality: 'Sample', team: teamRef(club), played: 14, goals: 14 - i, assists: Math.floor(rand() * 6), penalties: Math.floor(rand() * 3) }
    })
  }

  snap.news = Array.from({ length: 12 }, (_, n) => ({
    title: `Sample headline ${n + 1}: this is where real football news from the feeds appears`,
    link: `https://example.com/news/${n + 1}`,
    source: ['Example Source A', 'Example Source B', 'Example Source C'][n % 3],
    published: new Date(now.getTime() - n * 47 * 60000).toISOString(),
  }))
  snap.teams = teamIndex(teams)

  const teamNews = { sample: true, teams: {} }
  for (const t of teams) {
    const items = HEADLINES.map(([tag, title], i) => ({
      title: `[Sample] ${title(t.short)}`,
      link: `https://example.com/${t.slug}/${i + 1}`,
      source: ['Example Source A', 'Example Source B', 'Example Source C'][i % 3],
      published: new Date(now.getTime() - (i * 9 + (t.id % 7)) * 3600000).toISOString(),
      tag,
    }))
    teamNews.teams[t.slug] = { fetchedAt: iso, items: mergeTeamNews([items], { now: now.getTime() }) }
  }

  return { snapshot: snap, teamsCache: { sample: true, fetchedAt: iso, teams, seasonMatches }, teamNews }
}
