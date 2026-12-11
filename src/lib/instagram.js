import { parseBody } from './renderBody.jsx'
import { getCategory } from '../data/categories.js'
import { SITE } from '../config.js'

const MAX_POINT_SLIDES = 5

const CATEGORY_HASHTAGS = {
  'world-cup': ['#WorldCup', '#FIFAWorldCup', '#InternationalFootball'],
  leagues: ['#PremierLeague', '#LaLiga', '#SerieA', '#Bundesliga'],
  'champions-league': ['#ChampionsLeague', '#UCL', '#EuropeanFootball'],
  clubs: ['#FootballClubs', '#FootballHistory', '#Derby'],
  players: ['#FootballLegends', '#GOAT', '#FootballPlayers'],
  transfers: ['#TransferNews', '#TransferWindow', '#DeadlineDay'],
  tactics: ['#FootballTactics', '#Tactics', '#FootballAnalysis'],
}

const BASE_HASHTAGS = ['#Football', '#Soccer', '#FootballExplained', '#FootballFacts']

export function firstSentence(text, max = 170) {
  const match = text.match(/^.+?[.!?](?=\s|$)/)
  let s = match ? match[0] : text
  if (s.length > max) s = s.slice(0, s.lastIndexOf(' ', max - 1)) + '…'
  return s
}

export function buildCarousel(post) {
  const category = getCategory(post.category)
  const blocks = parseBody(post.body)
  const slides = [
    { type: 'cover', kicker: category.name, title: post.title },
    { type: 'stat', kicker: category.name, stat: post.card.stat, label: post.card.label },
  ]

  for (let i = 0; i < blocks.length && slides.length - 2 < MAX_POINT_SLIDES; i++) {
    if (blocks[i].type !== 'h2') continue
    const next = blocks[i + 1]
    let text = ''
    if (next?.type === 'p') text = firstSentence(next.text)
    else if (next?.type === 'ul') text = firstSentence(next.items[0])
    slides.push({ type: 'point', kicker: category.name, heading: blocks[i].text, text })
  }

  slides.push({ type: 'cta', kicker: category.name, title: post.title })
  return slides.map((s, i) => ({ ...s, index: i + 1, total: slides.length }))
}

export function buildCaption(post) {
  const slides = buildCarousel(post).filter((s) => s.type === 'point')
  const tags = [...(CATEGORY_HASHTAGS[post.category] || []), ...BASE_HASHTAGS]
  const lines = [
    post.title,
    '',
    post.excerpt,
    '',
    ...slides.map((s) => `▪️ ${s.heading}`),
    '',
    `💬 What's your take? Drop it in the comments.`,
    `🔗 Full breakdown at the link in bio — follow @${SITE.instagramHandle} for more.`,
    '',
    tags.join(' '),
  ]
  return lines.join('\n')
}
