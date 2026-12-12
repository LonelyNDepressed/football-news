import { SITE } from '../config.js'
import { CATEGORIES, getCategory } from '../data/categories.js'
import { POSTS, getPost } from '../data/posts.js'
import { COMPETITIONS, getCompetitionBySlug } from '../data/competitions.js'
import { SNAPSHOT } from '../data/live.js'
import { seasonLabel } from './live.js'

const DEFAULT_DESCRIPTION =
  'Football explained in plain English — leagues, the World Cup, clubs, players, transfers, and tactics.'

// Route list used by the prerender script; every entry becomes a static HTML file.
export function allRoutes() {
  return [
    '/',
    '/about/',
    '/privacy/',
    '/studio/',
    '/search/',
    '/scores/',
    '/tables/',
    '/news/',
    '/teams/',
    ...SNAPSHOT.teams.map((t) => `/teams/${t.slug}/`),
    ...COMPETITIONS.filter((c) => c.table).map((c) => `/tables/${c.slug}/`),
    ...CATEGORIES.map((c) => `/category/${c.slug}/`),
    ...POSTS.map((p) => `/post/${p.slug}/`),
  ]
}

export function metaFor(pathname) {
  const path = pathname.replace(/\/+$/, '') || '/'
  const [, section, slug] = path.split('/')

  if (path === '/') {
    return { title: `${SITE.name} — ${SITE.tagline}`, description: DEFAULT_DESCRIPTION, type: 'website' }
  }
  if (section === 'post') {
    const post = getPost(slug)
    if (post) {
      return {
        title: `${post.title} | ${SITE.name}`,
        description: post.excerpt,
        type: 'article',
        post,
      }
    }
  }
  if (section === 'category') {
    const cat = getCategory(slug)
    if (cat) {
      return { title: `${cat.name} — Explained | ${SITE.name}`, description: cat.blurb, type: 'website' }
    }
  }
  if (path === '/about') {
    return { title: `About | ${SITE.name}`, description: DEFAULT_DESCRIPTION, type: 'website' }
  }
  if (path === '/scores') {
    return {
      title: `Football Scores & Fixtures — Premier League, La Liga, Champions League | ${SITE.name}`,
      description: 'Latest football results and upcoming fixtures across 12 competitions, refreshed every 15 minutes.',
      type: 'website',
    }
  }
  if (path === '/tables') {
    return {
      title: `League Tables — Premier League, La Liga, Serie A, Bundesliga, Ligue 1 | ${SITE.name}`,
      description: "Up-to-date standings for Europe's top football leagues and the Champions League.",
      type: 'website',
    }
  }
  if (section === 'tables') {
    const comp = getCompetitionBySlug(slug)
    if (comp?.table) {
      const season = seasonLabel(SNAPSHOT.standings[comp.code])
      return {
        title: `${comp.name} Table ${season} — Standings & Top Scorers | ${SITE.name}`.replace('  ', ' '),
        description: `The latest ${comp.name} table${season ? ` for ${season}` : ''}, plus top scorers, recent results, and upcoming fixtures.`,
        type: 'website',
      }
    }
  }
  if (path === '/teams') {
    return {
      title: `Football Team News — Follow Your Club | ${SITE.name}`,
      description: `Pick your team for its own news hub: transfers, manager news, injuries, fixtures, results, and squad for ${SNAPSHOT.teams.length || 'hundreds of'} clubs and national teams.`,
      type: 'website',
    }
  }
  if (section === 'teams') {
    const team = SNAPSHOT.teams.find((t) => t.slug === slug)
    if (team) {
      return {
        title: `${team.short} News, Transfers & Fixtures | ${SITE.name}`,
        description: `The latest ${team.short} news — transfers, ${team.national ? 'head coach' : 'manager'} updates, and injuries — plus fixtures, results, league position, and squad.`,
        type: 'website',
      }
    }
  }
  if (path === '/news') {
    return {
      title: `Latest Football News — Headlines Around the Clock | ${SITE.name}`,
      description: 'The latest football headlines from the biggest outlets, updated around the clock.',
      type: 'website',
    }
  }
  if (path === '/privacy') {
    return { title: `Privacy policy | ${SITE.name}`, description: `How ${SITE.name} handles your data.`, type: 'website' }
  }
  if (path === '/studio') {
    return {
      title: `Instagram Studio | ${SITE.name}`,
      description: 'Turn any article into a ready-to-post Instagram carousel and caption.',
      type: 'website',
      noindex: true,
    }
  }
  if (path === '/search') {
    return { title: `Search | ${SITE.name}`, description: DEFAULT_DESCRIPTION, type: 'website', noindex: true }
  }
  return { title: `Page not found | ${SITE.name}`, description: DEFAULT_DESCRIPTION, type: 'website', noindex: true }
}

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

// Builds the <head> tags for a route. siteUrl has no trailing slash.
export function headTags(pathname, siteUrl) {
  const meta = metaFor(pathname)
  const url = `${siteUrl}${pathname}`
  const tags = [
    `<title>${esc(meta.title)}</title>`,
    `<meta name="description" content="${esc(meta.description)}" />`,
    `<link rel="canonical" href="${esc(url)}" />`,
    `<link rel="alternate" type="application/rss+xml" title="${esc(SITE.name)}" href="${esc(siteUrl)}/rss.xml" />`,
    `<meta property="og:type" content="${meta.type}" />`,
    `<meta property="og:site_name" content="${esc(SITE.name)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta property="og:title" content="${esc(meta.title)}" />`,
    `<meta property="og:description" content="${esc(meta.description)}" />`,
    `<meta property="og:image" content="${esc(siteUrl)}/og-image.png" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(meta.title)}" />`,
    `<meta name="twitter:description" content="${esc(meta.description)}" />`,
  ]
  if (meta.noindex) tags.push('<meta name="robots" content="noindex" />')
  if (meta.post) {
    const ld = {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: meta.post.title,
      description: meta.post.excerpt,
      datePublished: meta.post.date,
      dateModified: meta.post.updated || meta.post.date,
      articleSection: getCategory(meta.post.category)?.name,
      mainEntityOfPage: url,
      publisher: { '@type': 'Organization', name: SITE.name },
    }
    tags.push(`<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`)
  }
  return tags.join('\n    ')
}
