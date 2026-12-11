// Runs after `vite build` and the SSR build. Writes one static HTML file per route
// (so search engines and social previews see real content), plus 404.html,
// sitemap.xml, rss.xml and robots.txt.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(root, 'dist')
const basePath = (process.env.BASE_PATH || '').replace(/\/$/, '')
const siteUrl = (process.env.SITE_URL || `http://localhost:4173${basePath}`).replace(/\/$/, '')

const server = await import(pathToFileURL(path.join(root, 'dist-ssr/entry-server.js')).href)
const { render, allRoutes, headTags, POSTS, CATEGORIES, SITE } = server
const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8')

function page(route) {
  return template
    .replace('<!--app-head-->', headTags(route, siteUrl))
    .replace('<!--app-html-->', render(route))
}

function write(file, contents) {
  const full = path.join(dist, file)
  fs.mkdirSync(path.dirname(full), { recursive: true })
  fs.writeFileSync(full, contents)
}

const routes = allRoutes()
for (const route of routes) {
  write(path.join(route, 'index.html'), page(route))
}
write('404.html', page('/404/'))

const snapshotFile = path.join(root, 'src/data/live.generated.json')
if (fs.existsSync(snapshotFile)) write('data/live.json', fs.readFileSync(snapshotFile))

const xmlEsc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const sitemapEntries = [
  { loc: '/', changefreq: 'hourly' },
  { loc: '/about/' },
  { loc: '/privacy/' },
  { loc: '/scores/', changefreq: 'hourly' },
  { loc: '/tables/', changefreq: 'daily' },
  { loc: '/news/', changefreq: 'hourly' },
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
