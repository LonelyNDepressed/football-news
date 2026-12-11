import { Link } from 'react-router-dom'
import PostCard from '../components/PostCard.jsx'
import AdSlot from '../components/AdSlot.jsx'
import Newsletter from '../components/Newsletter.jsx'
import PitchLines from '../components/PitchLines.jsx'
import { CATEGORIES } from '../data/categories.js'
import { latestPosts, getPostsByCategory } from '../data/posts.js'
import { SITE } from '../config.js'
import { Freshness, MatchList, NewsList, Panel, SampleBanner, ScorersList, StandingsTable } from '../components/live.jsx'
import { SNAPSHOT } from '../data/live.js'
import { latestResults, nextFixtures } from '../lib/live.js'
import { useMounted } from '../lib/useMounted.js'

const BIG = ['PL', 'PD', 'SA', 'BL1', 'FL1', 'CL', 'WC', 'EC']

function LiveSection() {
  const mounted = useMounted()
  const timeZone = mounted ? undefined : 'UTC'
  const results = latestResults(SNAPSHOT.matches, 6, BIG)
  const fixtures = nextFixtures(SNAPSHOT.matches, 6, BIG)
  const news = SNAPSHOT.news.slice(0, 6)
  const table = SNAPSHOT.standings.PL?.groups?.[0]
  const scorers = SNAPSHOT.scorers.PL || []
  if (!results.length && !fixtures.length && !news.length && !table) return null

  return (
    <section className="mt-14" aria-labelledby="live-heading">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h2 id="live-heading" className="font-display text-2xl text-ink-900">Live from the pitch</h2>
        <Freshness iso={SNAPSHOT.generatedAt} />
      </div>
      <div className="mt-3">
        <SampleBanner />
      </div>
      <div className="mt-5 grid gap-6 lg:grid-cols-3">
        {results.length > 0 && (
          <Panel title="Latest results" to="/scores">
            <MatchList matches={results} timeZone={timeZone} showComp />
          </Panel>
        )}
        {fixtures.length > 0 && (
          <Panel title="Up next" to="/scores">
            <MatchList matches={fixtures} timeZone={timeZone} showComp />
          </Panel>
        )}
        {news.length > 0 && (
          <Panel title="Headlines" to="/news">
            <div className="px-3">
              <NewsList items={news} />
            </div>
          </Panel>
        )}
      </div>
      {table && (
        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <Panel title="Premier League table" to="/tables/premier-league" linkLabel="Full table">
            <StandingsTable group={table} compact limit={10} />
          </Panel>
          {scorers.length > 0 && (
            <Panel title="Golden Boot race" to="/tables/premier-league">
              <div className="px-3">
                <ScorersList scorers={scorers} limit={8} />
              </div>
            </Panel>
          )}
        </div>
      )}
    </section>
  )
}

export default function HomePage() {
  const posts = latestPosts()
  const [featured, ...rest] = posts
  const secondary = rest.slice(0, 2)
  const latest = rest.slice(2)

  return (
    <>
      <section className="relative overflow-hidden bg-pitch-900 text-white">
        <PitchLines className="absolute inset-0 h-full w-full text-white/[0.07]" />
        <div className="relative mx-auto max-w-6xl px-4 py-12 sm:py-16">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-pitch-300">{SITE.name}</p>
          <h1 className="mt-3 max-w-3xl font-display text-4xl leading-[1.05] sm:text-6xl">
            Everything you need to know about football.
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-pitch-100/90">
            Live scores, tables, and the day&apos;s headlines — plus plain-English explainers on leagues, the World Cup,
            clubs, players, transfers, and tactics.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/scores"
              className="rounded-full bg-pitch-400 px-5 py-2.5 font-semibold text-pitch-950 transition hover:bg-pitch-300"
            >
              Live scores &amp; tables
            </Link>
            <Link
              to={`/post/${featured.slug}`}
              className="rounded-full bg-white px-5 py-2.5 font-semibold text-pitch-900 transition hover:bg-pitch-100"
            >
              Start reading
            </Link>
            <a
              href={`https://instagram.com/${SITE.instagramHandle}`}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full px-5 py-2.5 font-semibold text-white ring-1 ring-white/40 transition hover:bg-white/10"
            >
              @{SITE.instagramHandle} on Instagram
            </a>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4">
        <section className="mt-10 grid gap-6 lg:grid-cols-3" aria-label="Featured">
          <div className="lg:col-span-2">
            <PostCard post={featured} variant="feature" />
          </div>
          <div className="grid gap-6">
            {secondary.map((p) => (
              <PostCard key={p.slug} post={p} />
            ))}
          </div>
        </section>

        <LiveSection />

        <section className="mt-14" aria-labelledby="topics-heading">
          <h2 id="topics-heading" className="font-display text-2xl text-ink-900">Explore by topic</h2>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {CATEGORIES.map((c) => (
              <Link
                key={c.slug}
                to={`/category/${c.slug}`}
                className="group rounded-2xl bg-white p-4 ring-1 ring-ink-100 transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <span className="text-2xl" aria-hidden="true">{c.emoji}</span>
                <span className="mt-2 block font-bold text-ink-900 group-hover:text-pitch-700">{c.name}</span>
                <span className="mt-1 block text-xs text-ink-400">
                  {getPostsByCategory(c.slug).length} articles
                </span>
              </Link>
            ))}
          </div>
        </section>

        <AdSlot className="mt-12" />

        <section className="mt-12" aria-labelledby="latest-heading">
          <h2 id="latest-heading" className="font-display text-2xl text-ink-900">Latest explainers</h2>
          <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {latest.map((p) => (
              <PostCard key={p.slug} post={p} />
            ))}
          </div>
        </section>

        <div className="mt-14">
          <Newsletter />
        </div>
      </div>
    </>
  )
}
