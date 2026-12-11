import AdSlot from '../components/AdSlot.jsx'
import Newsletter from '../components/Newsletter.jsx'
import { EmptyState, Freshness, NewsList, SampleBanner } from '../components/live.jsx'
import { SNAPSHOT } from '../data/live.js'
import { NEWS_SOURCES } from '../data/newsSources.js'

export default function NewsPage() {
  const items = SNAPSHOT.news
  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 pt-8 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div>
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h1 className="font-display text-3xl text-ink-900 sm:text-4xl">Latest football news</h1>
          <Freshness iso={SNAPSHOT.updated.news} />
        </div>
        <p className="mt-2 text-ink-500">
          Headlines from {NEWS_SOURCES.map((s) => s.name).join(', ')} — updated around the clock. Stories open on the
          publisher&apos;s site.
        </p>
        <div className="mt-4">
          <SampleBanner />
        </div>
        <div className="mt-4 rounded-2xl bg-white px-4 ring-1 ring-ink-100">
          {items.length ? (
            <NewsList items={items} />
          ) : (
            <div className="py-6">
              <EmptyState title="Headlines are on their way">The news wire fills automatically once the data feed runs.</EmptyState>
            </div>
          )}
        </div>
      </div>
      <aside className="space-y-6 lg:pt-14">
        <AdSlot />
        <Newsletter compact />
      </aside>
    </div>
  )
}
