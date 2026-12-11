import { SITE } from '../config.js'
import { CATEGORIES, getCategory } from '../data/categories.js'
import { POSTS, getPost } from '../data/posts.js'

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
      articleSection: getCategory(meta.post.category)?.name,
      mainEntityOfPage: url,
      publisher: { '@type': 'Organization', name: SITE.name },
    }
    tags.push(`<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`)
  }
  return tags.join('\n    ')
}
