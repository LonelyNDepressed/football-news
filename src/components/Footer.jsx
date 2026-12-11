import { Link } from 'react-router-dom'
import { CATEGORIES } from '../data/categories.js'
import { SITE } from '../config.js'
import { LogoMark } from './Logo.jsx'

export default function Footer() {
  return (
    <footer className="mt-16 bg-pitch-950 text-pitch-100">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3">
        <div>
          <div className="flex items-center gap-2">
            <LogoMark />
            <span className="font-display text-lg text-white">{SITE.name}</span>
          </div>
          <p className="mt-3 max-w-xs text-sm text-pitch-200/80">
            Football explained in plain English. Every story also comes as a ready-to-share Instagram carousel.
          </p>
        </div>

        <div>
          <h2 className="text-xs font-bold uppercase tracking-widest text-pitch-300">Topics</h2>
          <ul className="mt-3 grid grid-cols-2 gap-1.5 text-sm">
            {CATEGORIES.map((c) => (
              <li key={c.slug}>
                <Link to={`/category/${c.slug}`} className="hover:text-white">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-bold uppercase tracking-widest text-pitch-300">More</h2>
          <ul className="mt-3 space-y-1.5 text-sm">
            <li>
              <Link to="/about" className="hover:text-white">About</Link>
            </li>
            <li>
              <Link to="/privacy" className="hover:text-white">Privacy policy</Link>
            </li>
            <li>
              <a href={`${import.meta.env.BASE_URL}rss.xml`} className="hover:text-white">RSS feed</a>
            </li>
            <li>
              <a
                href={`https://instagram.com/${SITE.instagramHandle}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white"
              >
                Instagram @{SITE.instagramHandle}
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-pitch-900 px-4 py-4 text-center text-xs text-pitch-300/70">
        © {SITE.name}. Independent fan publication — not affiliated with FIFA, UEFA, or any league or club. Some
        links may be affiliate links.
      </div>
    </footer>
  )
}
