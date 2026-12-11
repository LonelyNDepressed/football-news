import { useParams } from 'react-router-dom'
import PostCard from '../components/PostCard.jsx'
import AdSlot from '../components/AdSlot.jsx'
import AffiliateBox from '../components/AffiliateBox.jsx'
import Newsletter from '../components/Newsletter.jsx'
import PitchLines from '../components/PitchLines.jsx'
import NotFoundPage from './NotFoundPage.jsx'
import { getCategory } from '../data/categories.js'
import { getPostsByCategory } from '../data/posts.js'
import { styleFor } from '../lib/categoryStyles.js'

export default function CategoryPage() {
  const { slug } = useParams()
  const cat = getCategory(slug)
  if (!cat) return <NotFoundPage />

  const posts = getPostsByCategory(slug).sort((a, b) => b.date.localeCompare(a.date))
  const s = styleFor(cat.color)

  return (
    <>
      <section className={`relative overflow-hidden bg-gradient-to-br text-white ${s.grad}`}>
        <PitchLines className="absolute inset-0 h-full w-full text-white/10" />
        <div className="relative mx-auto max-w-6xl px-4 py-12">
          <span className="text-4xl" aria-hidden="true">{cat.emoji}</span>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl">{cat.name}</h1>
          <p className="mt-3 max-w-2xl text-lg text-white/90">{cat.blurb}</p>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-8 px-4 pt-10 lg:grid-cols-[1fr_300px]">
        <div className="grid content-start gap-6 sm:grid-cols-2">
          {posts.map((p) => (
            <PostCard key={p.slug} post={p} />
          ))}
        </div>
        <aside className="space-y-6">
          <AffiliateBox category={slug} />
          <AdSlot />
          <Newsletter compact />
        </aside>
      </div>
    </>
  )
}
