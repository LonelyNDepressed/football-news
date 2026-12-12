import { useFavouriteTeam } from '../lib/teams.js'

export function TeamBadge({ team, size = 'md' }) {
  const sizes = { sm: 'h-7 w-7 text-[10px]', md: 'h-10 w-10 text-xs', lg: 'h-16 w-16 text-base sm:h-20 sm:w-20 sm:text-lg' }
  const label = team.tla || team.short.slice(0, 3).toUpperCase()
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-display ring-2 ${sizes[size]}`}
      style={{ background: team.colors.primary, color: team.colors.onPrimary, '--tw-ring-color': team.colors.secondary }}
    >
      {label}
    </span>
  )
}

export function FollowButton({ team, tone = 'light' }) {
  const { slug, setFavourite } = useFavouriteTeam()
  const following = slug === team.slug
  const base = 'inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition'
  const style =
    tone === 'light'
      ? following
        ? 'bg-ink-900/80 text-white ring-2 ring-white/70'
        : 'bg-white text-ink-900 hover:bg-white/90'
      : following
        ? 'bg-pitch-50 text-pitch-800 ring-1 ring-pitch-300'
        : 'bg-pitch-600 text-white hover:bg-pitch-700'
  return (
    <button
      type="button"
      aria-pressed={following}
      onClick={() => setFavourite(following ? null : team.slug)}
      className={`${base} ${style}`}
    >
      <span aria-hidden="true">{following ? '✓' : '★'}</span>
      {following ? 'Following' : 'Follow team'}
    </button>
  )
}
