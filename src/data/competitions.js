// Competitions covered by football-data.org's free tier that the site tracks.
// `table` / `scorers` control which extra endpoints the data job calls (the
// free tier allows 10 requests a minute, so keep these lists tight).
export const COMPETITIONS = [
  { code: 'PL', slug: 'premier-league', name: 'Premier League', short: 'Premier League', country: 'England', table: true, scorers: true },
  { code: 'PD', slug: 'la-liga', name: 'La Liga', short: 'La Liga', country: 'Spain', table: true, scorers: true },
  { code: 'SA', slug: 'serie-a', name: 'Serie A', short: 'Serie A', country: 'Italy', table: true, scorers: true },
  { code: 'BL1', slug: 'bundesliga', name: 'Bundesliga', short: 'Bundesliga', country: 'Germany', table: true, scorers: true },
  { code: 'FL1', slug: 'ligue-1', name: 'Ligue 1', short: 'Ligue 1', country: 'France', table: true, scorers: true },
  { code: 'CL', slug: 'champions-league', name: 'UEFA Champions League', short: 'Champions League', country: 'Europe', table: true, scorers: true },
  { code: 'ELC', slug: 'championship', name: 'EFL Championship', short: 'Championship', country: 'England', table: true, scorers: false },
  { code: 'DED', slug: 'eredivisie', name: 'Eredivisie', short: 'Eredivisie', country: 'Netherlands', table: true, scorers: false },
  { code: 'PPL', slug: 'primeira-liga', name: 'Primeira Liga', short: 'Primeira Liga', country: 'Portugal', table: true, scorers: false },
  { code: 'BSA', slug: 'brasileirao', name: 'Brasileirão Série A', short: 'Brasileirão', country: 'Brazil', table: false, scorers: false },
  { code: 'WC', slug: 'world-cup', name: 'FIFA World Cup', short: 'World Cup', country: 'World', table: false, scorers: false },
  { code: 'EC', slug: 'euros', name: 'UEFA European Championship', short: 'Euros', country: 'Europe', table: false, scorers: false },
]

export function getCompetition(code) {
  return COMPETITIONS.find((c) => c.code === code)
}

export function getCompetitionBySlug(slug) {
  return COMPETITIONS.find((c) => c.slug === slug)
}
