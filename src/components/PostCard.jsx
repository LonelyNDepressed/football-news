import { Link } from 'react-router-dom'
import { getCategory } from '../data/categories.js'
import { styleFor } from '../lib/categoryStyles.js'
import { formatDate } from '../lib/format.js'
import PitchLines from './PitchLines.jsx'

export function CategoryBadge({ slug }) {
  const cat = getCategory(slug)
  return (
    <Link
      to={`/category/${cat.slug}`}
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide ${styleFor(cat.color).badge}`}
    >
      {cat.name}
    </Link>
  )
}

export function StatPanel({ post, large }) {
  const cat = getCategory(post.category)
  const s = styleFor(cat.color)
  return (
    <div className={`relative overflow-hidden bg-gradient-to-br ${s.grad} ${large ? 'aspect-[16/10]' : 'aspect-[16/9]'}`}>
      <PitchLines className="absolute inset-0 h-full w-full text-white/15" />
      <div className="relative flex h-full flex-col justify-end p-4 text-white sm:p-5">
        <span className={`font-display leading-none ${large ? 'text-5xl sm:text-6xl' : 'text-4xl'}`}>
          {post.card.stat}
        </span>
        <span className={`mt-1.5 max-w-[22rem] font-medium leading-snug text-white/90 ${large ? 'text-base' : 'text-sm'}`}>
          {post.card.label}
        </span>
      </div>
    </div>
  )
}

export default function PostCard({ post, variant = 'default' }) {
  const large = variant === 'feature'
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-ink-100 transition hover:-translate-y-0.5 hover:shadow-md">
      <Link to={`/post/${post.slug}`} tabIndex={-1} aria-hidden="true">
        <StatPanel post={post} large={large} />
      </Link>
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-center gap-2 text-xs text-ink-400">
          <CategoryBadge slug={post.category} />
          <span>{post.readTime}</span>
        </div>
        <h3 className={`mt-2 font-bold leading-snug text-ink-900 ${large ? 'text-2xl sm:text-3xl' : 'text-lg'}`}>
          <Link to={`/post/${post.slug}`} className="group-hover:text-pitch-700">
            {post.title}
          </Link>
        </h3>
        <p className={`mt-2 text-ink-500 ${large ? 'text-base' : 'line-clamp-3 text-sm'}`}>{post.excerpt}</p>
        <time dateTime={post.date} className="mt-auto pt-3 text-xs text-ink-400">
          {formatDate(post.date)}
        </time>
      </div>
    </article>
  )
}
