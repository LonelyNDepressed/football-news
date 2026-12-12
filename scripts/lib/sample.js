// Fictional data shaped exactly like a real snapshot, for designing pages
// without an API key. `sample: true` makes the site show a "sample data" banner.
import { emptySnapshot } from './transform.js'

const LEAGUES = {
  PL: ['Arsenal', 'Liverpool', 'Man City', 'Chelsea', 'Newcastle', 'Aston Villa', 'Tottenham', 'Man United', 'Brighton', 'West Ham', 'Brentford', 'Fulham', 'Crystal Palace', 'Bournemouth', 'Everton', 'Wolves', 'Nottingham', 'Leeds United', 'Burnley', 'Sunderland'],
  PD: ['Barcelona', 'Real Madrid', 'Atlético', 'Athletic', 'Villarreal', 'Real Betis', 'Real Sociedad', 'Sevilla', 'Valencia', 'Girona', 'Celta', 'Osasuna', 'Mallorca', 'Getafe', 'Rayo Vallecano', 'Espanyol', 'Alavés', 'Elche', 'Levante', 'Real Oviedo'],
  SA: ['Inter', 'Napoli', 'Juventus', 'Milan', 'Atalanta', 'Roma', 'Lazio', 'Bologna', 'Fiorentina', 'Como', 'Torino', 'Udinese', 'Genoa', 'Cagliari', 'Parma', 'Lecce', 'Verona', 'Sassuolo', 'Cremonese', 'Pisa'],
  BL1: ['Bayern', 'Leverkusen', 'Dortmund', 'Leipzig', 'Frankfurt', 'Stuttgart', 'Freiburg', 'Wolfsburg', "M'gladbach", 'Mainz', 'Union Berlin', 'Werder Bremen', 'Augsburg', 'Hoffenheim', 'Köln', 'Hamburg', 'Heidenheim', 'St. Pauli'],
  FL1: ['PSG', 'Marseille', 'Monaco', 'Lille', 'Lyon', 'Nice', 'Lens', 'Rennes', 'Strasbourg', 'Toulouse', 'Brest', 'Nantes', 'Auxerre', 'Angers', 'Le Havre', 'Lorient', 'Metz', 'Paris FC'],
}
const PLAYERS = ['Marco Rossetti', 'Luka Andersen', 'Tomás Herrera', 'Jonah Becker', 'Yusuf Adeyemi', 'Kai Lindqvist', 'Rafael Moreira', 'Noah Fischer', 'Elias Dubois', 'Samir Haddad']

function rng(seed) {
  let s = seed
  return () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296)
}

function tla(name) {
  return name.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase()
}

function team(name) {
  return { name, full: name, tla: tla(name) }
}

export function sampleSnapshot(now) {
  const rand = rng(42)
  const snap = emptySnapshot()
  const iso = now.toISOString()
  snap.sample = true
  snap.generatedAt = iso
  snap.updated = { matches: iso, standings: iso, scorers: iso, news: iso }

  let id = 1
  for (const [code, teams] of Object.entries(LEAGUES)) {
    for (let day = -3; day <= 6; day++) {
      if ((day + code.length) % 3 === 1) continue
      const date = new Date(now.getTime() + day * 86400000)
      for (let k = 0; k < 4; k++) {
        const kick = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), 12 + k * 2, k % 2 ? 30 : 0))
        const finished = kick.getTime() + 2 * 3600000 < now.getTime()
        const live = !finished && kick.getTime() < now.getTime()
        const h = Math.floor(rand() * 4)
        const a = Math.floor(rand() * 3)
        const i = Math.floor(rand() * teams.length)
        const j = (i + 1 + Math.floor(rand() * (teams.length - 1))) % teams.length
        snap.matches.push({
          id: id++,
          utcDate: kick.toISOString(),
          status: finished ? 'FINISHED' : live ? 'IN_PLAY' : 'TIMED',
          matchday: 15,
          stage: 'REGULAR_SEASON',
          comp: code,
          home: team(teams[i]),
          away: team(teams[j]),
          score: finished || live ? { home: h, away: a } : { home: null, away: null },
          winner: finished ? (h > a ? 'HOME_TEAM' : h < a ? 'AWAY_TEAM' : 'DRAW') : null,
        })
      }
    }

    const rows = teams.map((name) => {
      const won = 2 + Math.floor(rand() * 9)
      const draw = Math.floor(rand() * 5)
      const lost = 14 - won - Math.min(draw, 14 - won)
      const gf = won * 2 + draw + Math.floor(rand() * 5)
      const ga = lost * 2 + draw + Math.floor(rand() * 4)
      return {
        team: team(name),
        played: won + Math.min(draw, 14 - won) + lost,
        won,
        draw: Math.min(draw, 14 - won),
        lost,
        gf,
        ga,
        gd: gf - ga,
        points: won * 3 + Math.min(draw, 14 - won),
        form: ['W', 'D', 'L', 'W', 'W'].sort(() => rand() - 0.5),
      }
    })
    rows.sort((x, y) => y.points - x.points || y.gd - x.gd || y.gf - x.gf)
    snap.standings[code] = {
      season: { start: '2026-08-15', end: '2027-05-23', currentMatchday: 15 },
      groups: [{ name: null, rows: rows.map((r, n) => ({ pos: n + 1, ...r })) }],
    }
    snap.scorers[code] = PLAYERS.map((player, n) => ({
      player,
      nationality: 'Sample',
      team: team(teams[(n * 3) % teams.length]),
      played: 14,
      goals: 14 - n,
      assists: Math.floor(rand() * 6),
      penalties: Math.floor(rand() * 3),
    }))
  }
  snap.matches.sort((a, b) => a.utcDate.localeCompare(b.utcDate) || a.id - b.id)

  snap.news = Array.from({ length: 12 }, (_, n) => ({
    title: `Sample headline ${n + 1}: this is where real football news from the feeds appears`,
    link: 'https://example.com/',
    source: ['Example Source A', 'Example Source B', 'Example Source C'][n % 3],
    published: new Date(now.getTime() - n * 47 * 60000).toISOString(),
  }))
  return snap
}
