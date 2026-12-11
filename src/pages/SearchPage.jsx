import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import PostCard from '../components/PostCard.jsx'
import { SearchIcon } from '../components/Icons.jsx'
import { searchPosts } from '../lib/search.js'

export default function SearchPage() {
  // The prerendered page can't know ?q=, so results render after mount.
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const [params, setParams] = useSearchParams()
  const q = mounted ? params.get('q') || '' : ''
  const results = searchPosts(q)

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8">
      <h1 className="font-display text-3xl text-ink-900">Search</h1>
      <form
        role="search"
        className="mt-4 max-w-xl"
        onSubmit={(e) => {
          e.preventDefault()
          setParams({ q: new FormData(e.currentTarget).get('q').trim() })
        }}
      >
        <label className="relative block">
          <span className="sr-only">Search articles</span>
          <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-300" />
          <input
            key={q}
            name="q"
            defaultValue={q}
            autoFocus
            placeholder="Try “offside”, “Messi”, or “transfer window”"
            className="w-full rounded-full border border-ink-200 bg-white py-3 pl-12 pr-4 focus:border-pitch-500 focus:outline-none"
          />
        </label>
      </form>

      {q && (
        <p className="mt-6 text-sm text-ink-500">
          {results.length} result{results.length === 1 ? '' : 's'} for “{q}”
        </p>
      )}
      <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {results.map((p) => (
          <PostCard key={p.slug} post={p} />
        ))}
      </div>
    </div>
  )
}
