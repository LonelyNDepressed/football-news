import { AFFILIATE_LINKS } from '../config.js'

function affiliateLinksFor(category) {
  return AFFILIATE_LINKS.filter((l) => l.url && l.categories.includes(category))
}

export default function AffiliateBox({ category }) {
  const links = affiliateLinksFor(category)
  if (links.length === 0) return null

  return (
    <aside className="rounded-2xl bg-white p-5 ring-1 ring-ink-100">
      <h2 className="text-xs font-bold uppercase tracking-widest text-ink-400">Gear up</h2>
      <ul className="mt-3 space-y-3">
        {links.map((l) => (
          <li key={l.id}>
            <a
              href={l.url}
              target="_blank"
              rel="sponsored noopener noreferrer"
              className="group block rounded-xl p-2 -m-2 hover:bg-pitch-50"
            >
              <span className="block font-semibold text-ink-900 group-hover:text-pitch-700">{l.title} →</span>
              <span className="block text-sm text-ink-500">{l.blurb}</span>
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-[11px] text-ink-300">We may earn a commission from purchases made through these links.</p>
    </aside>
  )
}
