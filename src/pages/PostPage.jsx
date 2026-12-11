import { Fragment } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CategoryBadge, StatPanel } from '../components/PostCard.jsx'
import PostCard from '../components/PostCard.jsx'
import AdSlot from '../components/AdSlot.jsx'
import AffiliateBox from '../components/AffiliateBox.jsx'
import Newsletter from '../components/Newsletter.jsx'
import ShareButtons from '../components/ShareButtons.jsx'
import { InstagramIcon } from '../components/Icons.jsx'
import NotFoundPage from './NotFoundPage.jsx'
import { getCategory } from '../data/categories.js'
import { getPost, getRelatedPosts } from '../data/posts.js'
import { parseBody, renderBlock, slugify } from '../lib/renderBody.jsx'
import { formatDate } from '../lib/format.js'
import { buildCarousel } from '../lib/instagram.js'
import { SITE } from '../config.js'

// The in-article ad goes just before this subheading (i.e. after two full sections).
const AD_BEFORE_HEADING = 3

export default function PostPage() {
  const { slug } = useParams()
  const post = getPost(slug)
  if (!post) return <NotFoundPage />

  const category = getCategory(post.category)
  const blocks = parseBody(post.body)
  const headings = blocks.filter((b) => b.type === 'h2')
  const related = getRelatedPosts(post)
  let h2Count = 0

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8">
      <nav aria-label="Breadcrumb" className="text-sm text-ink-400">
        <Link to="/" className="hover:text-pitch-700">Home</Link>
        <span className="mx-2">/</span>
        <Link to={`/category/${category.slug}`} className="hover:text-pitch-700">{category.name}</Link>
      </nav>

      <div className="mt-4 grid gap-10 lg:grid-cols-[minmax(0,1fr)_300px]">
        <article>
          <header>
            <CategoryBadge slug={post.category} />
            <h1 className="mt-3 font-display text-3xl leading-tight text-ink-900 sm:text-[2.6rem]">{post.title}</h1>
            <p className="mt-4 text-lg text-ink-500">{post.excerpt}</p>
            <p className="mt-4 text-sm text-ink-400">
              By <span className="font-semibold text-ink-600">{SITE.author}</span> ·{' '}
              <time dateTime={post.date}>{formatDate(post.date)}</time>
              {post.updated && (
                <>
                  {' '}· Updated <time dateTime={post.updated}>{formatDate(post.updated)}</time>
                </>
              )}{' '}
              · {post.readTime}
            </p>
          </header>

          <div className="mt-6 overflow-hidden rounded-2xl">
            <StatPanel post={post} large />
          </div>

          <div className="prose-article mt-8">
            {blocks.map((block, i) => {
              const showAd = block.type === 'h2' && ++h2Count === AD_BEFORE_HEADING
              return (
                <Fragment key={i}>
                  {showAd && <AdSlot className="my-8" />}
                  {renderBlock(block, i)}
                </Fragment>
              )
            })}
          </div>

          <div className="mt-10 space-y-5 border-t border-ink-100 pt-6">
            <ShareButtons title={post.title} />
            <Link
              to={`/studio?post=${post.slug}`}
              className="flex items-center gap-3 rounded-2xl bg-gradient-to-r from-fuchsia-600 via-rose-500 to-amber-400 p-4 text-white transition hover:opacity-95"
            >
              <InstagramIcon className="h-8 w-8 shrink-0" />
              <span>
                <span className="block font-bold">Get this story as an Instagram carousel</span>
                <span className="block text-sm text-white/90">
                  {buildCarousel(post).length} ready-made slides plus a caption with hashtags →
                </span>
              </span>
            </Link>
          </div>
        </article>

        <aside className="space-y-6 lg:sticky lg:top-32 lg:self-start">
          {headings.length > 0 && (
            <nav aria-label="In this article" className="hidden rounded-2xl bg-white p-5 ring-1 ring-ink-100 lg:block">
              <h2 className="text-xs font-bold uppercase tracking-widest text-ink-400">In this article</h2>
              <ol className="mt-3 space-y-2 text-sm">
                {headings.map((h) => (
                  <li key={h.text}>
                    <a href={`#${slugify(h.text)}`} className="text-ink-600 hover:text-pitch-700">
                      {h.text}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          )}
          <AffiliateBox category={post.category} />
          <AdSlot />
        </aside>
      </div>

      {related.length > 0 && (
        <section className="mt-14" aria-labelledby="related-heading">
          <h2 id="related-heading" className="font-display text-2xl text-ink-900">More on {category.name}</h2>
          <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <PostCard key={p.slug} post={p} />
            ))}
          </div>
        </section>
      )}

      <div className="mt-14">
        <Newsletter />
      </div>
    </div>
  )
}
