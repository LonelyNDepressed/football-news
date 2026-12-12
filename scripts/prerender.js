// Runs after `vite build` and the SSR build. Writes one static HTML file per route
// (so search engines and social previews see real content), plus 404.html,
// sitemap.xml, rss.xml and robots.txt.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { loadTeamCaches, teamPageData } from './lib/teamPages.js'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(root, 'dist')
const basePath = (process.env.BASE_PATH || '').replace(/\/$/, '')
const siteUrl = (process.env.SITE_URL || `http://localhost:4173${basePath}`).replace(/\/$/, '')

const server = await import(pathToFileURL(path.join(root, 'dist-ssr/entry-server.js')).href)
const { render, allRoutes, headTags, POSTS, CATEGORIES, SITE } = server
const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8')

const snapshotFile = path.join(root, 'src/data/live.generated.json')
const snapshot = fs.existsSync(snapshotFile) ? JSON.parse(fs.readFileSync(snapshotFile, 'utf8')) : null
const caches = loadTeamCaches(root)
const teamData = teamPageData(caches, snapshot?.matches)

function page(route, pageData) {
  const embed = pageData
    ? `<script type="application/json" id="page-data">${JSON.stringify(pageData).replace(/</g, '\\u003c')}</script>\n  </body>`
    : '</body>'
  return template
    .replace('<!--app-head-->', headTags(route, siteUrl))
    .replace('<!--app-html-->', render(route, pageData))
    .replace('</body>', embed)
}

function teamRouteData(route) {
  const slug = route.match(/^\/teams\/([^/]+)\/$/)?.[1]
  return slug && teamData[slug] ? { key: `team:${slug}`, data: teamData[slug] } : undefined
}

function write(file, contents) {
  const full = path.join(dist, file)
  fs.mkdirSync(path.dirname(full), { recursive: true })
  fs.writeFileSync(full, contents)
}

const routes = allRoutes()
for (const route of routes) {
  write(path.join(route, 'index.html'), page(route, teamRouteData(route)))
}
for (const [slug, data] of Object.entries(teamData)) write(`data/teams/${slug}.json`, JSON.stringify(data))
write('404.html', page('/404/'))

// Published so the next data run can fall back to it if a source fails.
if (snapshot) write('data/live.json', JSON.stringify(snapshot))
if (caches.teamsCache) write('data/teams-cache.json', JSON.stringify(caches.teamsCache))
if (caches.teamNews) write('data/team-news.json', JSON.stringify(caches.teamNews))

const xmlEsc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const sitemapEntries = [
  { loc: '/', changefreq: 'hourly' },
  { loc: '/about/' },
  { loc: '/privacy/' },
  { loc: '/scores/', changefreq: 'hourly' },
  { loc: '/tables/', changefreq: 'daily' },
  { loc: '/news/', changefreq: 'hourly' },
  { loc: '/teams/', changefreq: 'daily' },
  ...routes.filter((r) => r.startsWith('/teams/') && r !== '/teams/').map((loc) => ({ loc, changefreq: 'hourly' })),
  ...routes.filter((r) => r.startsWith('/tables/') && r !== '/tables/').map((loc) => ({ loc, changefreq: 'daily' })),
  ...CATEGORIES.map((c) => ({
    loc: `/category/${c.slug}/`,
    lastmod: POSTS.filter((p) => p.category === c.slug).map((p) => p.date).sort().at(-1),
  })),
  ...POSTS.map((p) => ({ loc: `/post/${p.slug}/`, lastmod: p.updated || p.date })),
]
write(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapEntries
  .map((e) => `  <url><loc>${xmlEsc(siteUrl + e.loc)}</loc>${e.lastmod ? `<lastmod>${e.lastmod}</lastmod>` : ''}${e.changefreq ? `<changefreq>${e.changefreq}</changefreq>` : ''}</url>`)
  .join('\n')}
</urlset>
`,
)

const rssItems = [...POSTS]
  .sort((a, b) => b.date.localeCompare(a.date))
  .map(
    (p) => `    <item>
      <title>${xmlEsc(p.title)}</title>
      <link>${xmlEsc(`${siteUrl}/post/${p.slug}/`)}</link>
      <guid>${xmlEsc(`${siteUrl}/post/${p.slug}/`)}</guid>
      <pubDate>${new Date(`${p.date}T09:00:00Z`).toUTCString()}</pubDate>
      <description>${xmlEsc(p.excerpt)}</description>
    </item>`,
  )
  .join('\n')
write(
  'rss.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${xmlEsc(SITE.name)}</title>
    <link>${xmlEsc(`${siteUrl}/`)}</link>
    <description>${xmlEsc(SITE.tagline)}</description>
${rssItems}
  </channel>
</rss>
`,
)

write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`)

console.log(`Prerendered ${routes.length} routes + 404.html, sitemap.xml, rss.xml, robots.txt for ${siteUrl}`)
