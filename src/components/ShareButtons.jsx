import { useState } from 'react'

const TARGETS = [
  { id: 'x', label: 'X', build: (url, text) => `https://twitter.com/intent/tweet?text=${text}&url=${url}` },
  { id: 'whatsapp', label: 'WhatsApp', build: (url, text) => `https://wa.me/?text=${text}%20${url}` },
  { id: 'facebook', label: 'Facebook', build: (url) => `https://www.facebook.com/sharer/sharer.php?u=${url}` },
  { id: 'reddit', label: 'Reddit', build: (url, text) => `https://www.reddit.com/submit?url=${url}&title=${text}` },
]

export default function ShareButtons({ title }) {
  const [copied, setCopied] = useState(false)

  function share(target) {
    const url = encodeURIComponent(window.location.href)
    const text = encodeURIComponent(title)
    window.open(target.build(url, text), '_blank', 'noopener,noreferrer')
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // Clipboard can be blocked in insecure contexts; nothing useful to do.
    }
  }

  const btn =
    'rounded-full bg-white px-3.5 py-1.5 text-sm font-semibold text-ink-700 ring-1 ring-ink-200 transition hover:bg-pitch-50 hover:text-pitch-800 hover:ring-pitch-200'

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="mr-1 text-xs font-bold uppercase tracking-widest text-ink-400">Share</span>
      {TARGETS.map((t) => (
        <button key={t.id} type="button" onClick={() => share(t)} className={btn}>
          {t.label}
        </button>
      ))}
      <button type="button" onClick={copy} className={btn}>
        {copied ? 'Copied ✓' : 'Copy link'}
      </button>
    </div>
  )
}
