import { Link } from 'react-router-dom'
import Newsletter from '../components/Newsletter.jsx'
import { SITE } from '../config.js'

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-10">
      <h1 className="font-display text-4xl text-ink-900">About {SITE.name}</h1>
      <div className="prose-article mt-6">
        <p>
          The final third is the part of the pitch where games are decided. This site is about the part of football
          that decides whether you actually understand what you&apos;re watching.
        </p>
        <p>
          We write plain-English explainers on everything that matters in the game: how the{' '}
          <Link to="/category/world-cup" className="font-semibold text-pitch-700 underline">World Cup</Link> works,
          what makes each of Europe&apos;s{' '}
          <Link to="/category/leagues" className="font-semibold text-pitch-700 underline">big leagues</Link> different,
          the <Link to="/category/clubs" className="font-semibold text-pitch-700 underline">clubs</Link> and{' '}
          <Link to="/category/players" className="font-semibold text-pitch-700 underline">players</Link> that shaped
          history, how <Link to="/category/transfers" className="font-semibold text-pitch-700 underline">transfers</Link>{' '}
          really work, and the <Link to="/category/tactics" className="font-semibold text-pitch-700 underline">tactics and rules</Link>{' '}
          fans argue about every weekend.
        </p>
        <h2>Accuracy</h2>
        <p>
          Records and statistics are checked at the time of writing and marked as such where they could change. If you
          spot something out of date, tell us on Instagram and we&apos;ll fix it.
        </p>
        <h2>Independence</h2>
        <p>
          {SITE.name} is an independent fan publication and is not affiliated with FIFA, UEFA, any league, or any club.
          The site is supported by advertising and affiliate links; that never decides what we write.
        </p>
      </div>
      <div className="mt-10">
        <Newsletter />
      </div>
    </div>
  )
}
