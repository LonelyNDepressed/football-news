import { NEWSLETTER_ACTION, SITE } from '../config.js'
import { InstagramIcon } from './Icons.jsx'

export default function Newsletter({ compact = false }) {
  return (
    <section className={`relative overflow-hidden rounded-2xl bg-pitch-900 text-white ${compact ? 'p-5' : 'p-6 sm:p-8'}`}>
      <div className="relative">
        <h2 className={`font-display ${compact ? 'text-xl' : 'text-2xl sm:text-3xl'}`}>Never miss a breakdown.</h2>
        <p className="mt-2 max-w-xl text-sm text-pitch-100/90">
          {NEWSLETTER_ACTION
            ? 'One email a week: the best explainers, the stats that matter, and nothing else.'
            : `Daily football carousels, stats, and explainers on Instagram.`}
        </p>

        {NEWSLETTER_ACTION ? (
          <form action={NEWSLETTER_ACTION} method="post" target="_blank" className="mt-4 flex max-w-md flex-col gap-2 sm:flex-row">
            <label className="flex-1">
              <span className="sr-only">Email address</span>
              <input
                type="email"
                name="email"
                required
                placeholder="you@example.com"
                className="w-full rounded-full border-0 px-4 py-2.5 text-ink-900 focus:outline-none focus:ring-2 focus:ring-pitch-400"
              />
            </label>
            <button className="rounded-full bg-pitch-400 px-5 py-2.5 font-semibold text-pitch-950 transition hover:bg-pitch-300">
              Subscribe
            </button>
          </form>
        ) : (
          <a
            href={`https://instagram.com/${SITE.instagramHandle}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 font-semibold text-pitch-900 transition hover:bg-pitch-100"
          >
            <InstagramIcon className="h-5 w-5" />
            Follow @{SITE.instagramHandle}
          </a>
        )}
      </div>
    </section>
  )
}
