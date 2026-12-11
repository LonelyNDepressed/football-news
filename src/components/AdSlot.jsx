import { useEffect, useRef } from 'react'
import { ADSENSE_CLIENT, ADSENSE_SLOT } from '../config.js'

export default function AdSlot({ className = '' }) {
  const pushed = useRef(false)
  const enabled = Boolean(ADSENSE_CLIENT && ADSENSE_SLOT)

  useEffect(() => {
    if (!enabled || pushed.current) return
    pushed.current = true
    try {
      ;(window.adsbygoogle = window.adsbygoogle || []).push({})
    } catch {
      // AdSense throws if blocked by an ad blocker; the page should keep working.
    }
  }, [enabled])

  if (!enabled) {
    if (!import.meta.env.DEV) return null
    return (
      <div
        className={`flex h-28 items-center justify-center rounded-xl border-2 border-dashed border-ink-200 text-xs font-medium uppercase tracking-widest text-ink-300 ${className}`}
      >
        Ad slot — set ADSENSE_CLIENT / ADSENSE_SLOT in src/config.js
      </div>
    )
  }

  return (
    <div className={className}>
      <p className="mb-1 text-center text-[10px] uppercase tracking-widest text-ink-300">Advertisement</p>
      <ins
        className="adsbygoogle block"
        data-ad-client={ADSENSE_CLIENT}
        data-ad-slot={ADSENSE_SLOT}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  )
}
