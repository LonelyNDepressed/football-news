import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { CATEGORIES } from '../data/categories.js'
import { SITE } from '../config.js'
import { LogoMark } from './Logo.jsx'
import { InstagramIcon, SearchIcon } from './Icons.jsx'
import { TeamBadge } from './team.jsx'
import { useFavouriteTeam } from '../lib/teams.js'

const LIVE_LINKS = [
  { to: '/scores', label: 'Scores' },
  { to: '/tables', label: 'Tables' },
  { to: '/news', label: 'News' },
  { to: '/teams', label: 'Teams' },
]

function navClass(strong) {
  return ({ isActive }) =>
    `block rounded-full px-3 py-1.5 transition ${strong ? 'font-bold' : 'font-medium'} ${
      isActive ? 'bg-pitch-500 text-white' : 'text-pitch-100 hover:bg-pitch-900'
    }`
}

export default function Header() {
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const { team: myTeam } = useFavouriteTeam()

  function onSearch(e) {
    e.preventDefault()
    const term = q.trim()
    if (term) navigate(`/search?q=${encodeURIComponent(term)}`)
  }

  return (
    <header className="sticky top-0 z-30 border-b border-pitch-900 bg-pitch-950 text-white">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
        <Link to="/" className="flex shrink-0 items-center gap-2" aria-label={`${SITE.name} home`}>
          <LogoMark />
          <span className="font-display text-lg leading-none tracking-tight sm:text-xl">{SITE.name}</span>
        </Link>

        <form onSubmit={onSearch} className="ml-auto hidden max-w-xs flex-1 sm:block" role="search">
          <label className="relative block">
            <span className="sr-only">Search articles</span>
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-pitch-300" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search football topics…"
              className="w-full rounded-full border border-pitch-800 bg-pitch-900 py-2 pl-9 pr-3 text-sm text-white placeholder:text-pitch-300/70 focus:border-pitch-400 focus:outline-none"
            />
          </label>
        </form>

        <Link
          to="/search"
          className="ml-auto rounded-full p-2 text-pitch-100 hover:bg-pitch-900 sm:hidden"
          aria-label="Search"
        >
          <SearchIcon className="h-5 w-5" />
        </Link>

        {myTeam && (
          <Link
            to={`/teams/${myTeam.slug}`}
            className="flex shrink-0 items-center gap-1.5 rounded-full bg-pitch-900 py-1 pl-1 pr-3 text-sm font-semibold text-white ring-1 ring-pitch-700 hover:bg-pitch-800"
            title="Your team"
          >
            <TeamBadge team={myTeam} size="sm" />
            <span className="hidden max-w-[8rem] truncate sm:inline">{myTeam.short}</span>
          </Link>
        )}

        <a
          href={`https://instagram.com/${SITE.instagramHandle}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex shrink-0 items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-pitch-900 transition hover:bg-pitch-100"
        >
          <InstagramIcon className="h-4 w-4" />
          <span className="hidden md:inline">Follow</span>
        </a>
      </div>

      <nav aria-label="Sections" className="relative border-t border-pitch-900/80">
        <ul className="mx-auto flex max-w-6xl items-center gap-1 overflow-x-auto px-3 py-1.5 pr-10 text-sm [scrollbar-width:none]">
          {LIVE_LINKS.map((l) => (
            <li key={l.to} className="shrink-0">
              <NavLink to={l.to} className={navClass(true)}>
                {l.label}
              </NavLink>
            </li>
          ))}
          <li aria-hidden="true" className="mx-1 h-4 w-px shrink-0 bg-pitch-800" />
          {CATEGORIES.map((c) => (
            <li key={c.slug} className="shrink-0">
              <NavLink to={`/category/${c.slug}`} className={navClass(false)}>
                {c.name}
              </NavLink>
            </li>
          ))}
        </ul>
        {/* Fade hints that the row scrolls sideways on small screens. */}
        <span className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-pitch-950 lg:hidden" />
      </nav>
    </header>
  )
}
