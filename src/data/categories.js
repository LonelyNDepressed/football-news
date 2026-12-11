export const CATEGORIES = [
  {
    slug: 'world-cup',
    name: 'World Cup',
    emoji: '🏆',
    color: 'amber',
    blurb: 'The tournament that stops the planet — history, format, and how nations qualify.',
  },
  {
    slug: 'leagues',
    name: 'Leagues',
    emoji: '⚽',
    color: 'emerald',
    blurb: "The Premier League, La Liga, Serie A, Bundesliga, Ligue 1 — how Europe's top flights work.",
  },
  {
    slug: 'champions-league',
    name: 'Champions League',
    emoji: '⭐',
    color: 'indigo',
    blurb: "Europe's premier club competition, its new format, and its greatest nights.",
  },
  {
    slug: 'clubs',
    name: 'Clubs',
    emoji: '🛡️',
    color: 'rose',
    blurb: 'The institutions, rivalries, and dynasties that define club football.',
  },
  {
    slug: 'players',
    name: 'Players',
    emoji: '👟',
    color: 'sky',
    blurb: 'The names that defined eras, and the debates that never settle.',
  },
  {
    slug: 'transfers',
    name: 'Transfers',
    emoji: '🔁',
    color: 'orange',
    blurb: 'How the market actually works — windows, fees, loans, and the jargon explained.',
  },
  {
    slug: 'tactics',
    name: 'Tactics & Rules',
    emoji: '📋',
    color: 'violet',
    blurb: 'Formations, laws of the game, and the decisions fans never stop arguing about.',
  },
]

export function getCategory(slug) {
  return CATEGORIES.find((c) => c.slug === slug)
}
