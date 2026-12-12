import { useEffect, useState } from 'react'

// Per-page data too big to bundle with every page (e.g. one team's season).
// Prerendered pages embed it as <script id="page-data">, so hydration has it
// immediately; client-side navigation fetches the same JSON file instead.
const cache = new Map()

export function primePageData(key, data) {
  cache.set(key, data)
}

function readEmbedded(key) {
  if (typeof document === 'undefined') return undefined
  const el = document.getElementById('page-data')
  if (!el) return undefined
  try {
    const parsed = JSON.parse(el.textContent)
    if (parsed.key !== key) return undefined
    cache.set(key, parsed.data)
    return parsed.data
  } catch {
    return undefined
  }
}

export function usePageData(key, url) {
  const [state, setState] = useState(() => ({ data: cache.get(key) ?? readEmbedded(key) ?? null, error: false }))

  useEffect(() => {
    if (state.data || state.error) return
    let cancelled = false
    fetch(url)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`)
        return r.json()
      })
      .then((data) => {
        cache.set(key, data)
        if (!cancelled) setState({ data, error: false })
      })
      .catch(() => {
        if (!cancelled) setState({ data: null, error: true })
      })
    return () => {
      cancelled = true
    }
  }, [key, url, state.data, state.error])

  return state
}
