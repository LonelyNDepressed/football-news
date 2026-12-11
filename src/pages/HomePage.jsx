import { Link } from 'react-router-dom'
import PostCard from '../components/PostCard.jsx'
import AdSlot from '../components/AdSlot.jsx'
import Newsletter from '../components/Newsletter.jsx'
import PitchLines from '../components/PitchLines.jsx'
import { CATEGORIES } from '../data/categories.js'
import { latestPosts, getPostsByCategory } from '../data/posts.js'
import { SITE } from '../config.js'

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
            Leagues, the World Cup, clubs, players, transfers, and tactics — explained in plain English. No jargon, no
            clickbait.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to={`/post/${featured.slug}`}
              className="rounded-full bg-pitch-400 px-5 py-2.5 font-semibold text-pitch-950 transition hover:bg-pitch-300"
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
