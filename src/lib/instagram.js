import { getCategory } from '../data/categories.js'
import { CAROUSEL_COPY } from '../data/carouselCopy.js'
import { SITE } from '../config.js'

const CATEGORY_HASHTAGS = {
  'world-cup': ['#WorldCup', '#FIFAWorldCup', '#InternationalFootball'],
  leagues: ['#PremierLeague', '#LaLiga', '#SerieA', '#Bundesliga'],
  'champions-league': ['#ChampionsLeague', '#UCL', '#EuropeanFootball'],
  clubs: ['#FootballClubs', '#FootballHistory', '#Derby'],
  players: ['#FootballLegends', '#GOAT', '#FootballPlayers'],
  transfers: ['#TransferNews', '#TransferWindow', '#DeadlineDay'],
  tactics: ['#FootballTactics', '#Tactics', '#FootballAnalysis'],
}

export const BASE_HASHTAGS = ['#Football', '#Soccer', '#FootballExplained', '#FootballFacts']

export function numberSlides(slides) {
  return slides.map((s, i) => ({ ...s, index: i + 1, total: slides.length }))
}

export function buildCarousel(post) {
  const category = getCategory(post.category)
  const points = CAROUSEL_COPY[post.slug] || []
  return numberSlides([
    { type: 'cover', kicker: category.name, title: post.title },
    { type: 'stat', kicker: category.name, stat: post.card.stat, label: post.card.label },
    ...points.map((p, i) => ({ type: 'point', kicker: category.name, number: i + 1, heading: p.heading, text: p.text })),
    { type: 'cta', kicker: category.name, title: post.title },
  ])
}

export function buildCaption(post) {
  const points = CAROUSEL_COPY[post.slug] || []
  const tags = [...(CATEGORY_HASHTAGS[post.category] || []), ...BASE_HASHTAGS]
  return [
    post.title,
    '',
    post.excerpt,
    '',
    ...points.map((p) => `▪️ ${p.heading}`),
    '',
    `💬 What's your take? Drop it in the comments.`,
    `🔗 Full breakdown at the link in bio — follow @${SITE.instagramHandle} for more.`,
    '',
    tags.join(' '),
  ].join('\n')
}
