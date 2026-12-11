import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import InstagramSlide from '../components/InstagramSlide.jsx'
import { CopyIcon, DownloadIcon } from '../components/Icons.jsx'
import { CATEGORIES } from '../data/categories.js'
import { getPost, latestPosts, getPostsByCategory } from '../data/posts.js'
import { buildCaption, buildCarousel } from '../lib/instagram.js'
import { nodeToPng, triggerDownload } from '../lib/exportImage.js'

const SLIDE_LABELS = { cover: 'Cover', stat: 'Stat', point: 'Key point', cta: 'Call to action' }

export default function StudioPage() {
  // The prerendered HTML can't know the ?post= query, so render the tool after mount.
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8">
      <h1 className="font-display text-3xl text-ink-900 sm:text-4xl">Instagram Studio</h1>
      <p className="mt-2 max-w-2xl text-ink-500">
        Every article on the site is also an Instagram carousel. Pick a story, download the 1080×1080 slides, copy the
        caption, and post.
      </p>
      {mounted ? <Studio /> : <p className="mt-8 text-ink-400">Loading studio…</p>}
    </div>
  )
}

function Studio() {
  const [params, setParams] = useSearchParams()
  const post = getPost(params.get('post')) || latestPosts()[0]
  const slides = useMemo(() => buildCarousel(post), [post])
  const caption = useMemo(() => buildCaption(post), [post])
  const refs = useRef([])
  const [busy, setBusy] = useState(null)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState('')

  async function download(i) {
    const dataUrl = await nodeToPng(refs.current[i])
    triggerDownload(dataUrl, `${post.slug}-${String(i + 1).padStart(2, '0')}.png`)
  }

  async function run(key, fn) {
    setBusy(key)
    setError('')
    try {
      await fn()
    } catch {
      setError('Could not generate the image. Try again, or use a desktop browser.')
    } finally {
      setBusy(null)
    }
  }

  async function copyCaption() {
    try {
      await navigator.clipboard.writeText(caption)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      setError('Clipboard blocked — select the caption text and copy it manually.')
    }
  }

  const btn =
    'inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition disabled:cursor-wait disabled:opacity-60'

  return (
    <>
      <div className="mt-6 flex flex-col gap-3 rounded-2xl bg-white p-4 ring-1 ring-ink-100 sm:flex-row sm:items-center">
        <label className="flex-1">
          <span className="text-xs font-bold uppercase tracking-widest text-ink-400">Article</span>
          <select
            value={post.slug}
            onChange={(e) => setParams({ post: e.target.value })}
            className="mt-1 block w-full rounded-xl border border-ink-200 bg-white px-3 py-2 text-sm focus:border-pitch-500 focus:outline-none"
          >
            {CATEGORIES.map((c) => (
              <optgroup key={c.slug} label={c.name}>
                {getPostsByCategory(c.slug).map((p) => (
                  <option key={p.slug} value={p.slug}>
                    {p.title}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
        <div className="flex flex-wrap gap-2 sm:self-end">
          <button
            type="button"
            disabled={busy !== null}
            onClick={() =>
              run('all', async () => {
                for (let i = 0; i < slides.length; i++) await download(i)
              })
            }
            className={`${btn} bg-pitch-600 text-white hover:bg-pitch-700`}
          >
            <DownloadIcon className="h-4 w-4" />
            {busy === 'all' ? 'Generating…' : `Download all ${slides.length}`}
          </button>
          <button type="button" onClick={copyCaption} className={`${btn} bg-ink-900 text-white hover:bg-ink-800`}>
            <CopyIcon className="h-4 w-4" />
            {copied ? 'Copied ✓' : 'Copy caption'}
          </button>
        </div>
      </div>

      {error && <p className="mt-3 rounded-xl bg-rose-50 px-4 py-2 text-sm text-rose-700">{error}</p>}

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {slides.map((slide, i) => (
            <figure key={`${post.slug}-${i}`}>
              <div className="overflow-hidden rounded-xl shadow-md ring-1 ring-ink-200">
                <InstagramSlide ref={(el) => (refs.current[i] = el)} slide={slide} category={post.category} />
              </div>
              <figcaption className="mt-2 flex items-center justify-between text-xs text-ink-400">
                <span>
                  Slide {slide.index} · {SLIDE_LABELS[slide.type]}
                </span>
                <button
                  type="button"
                  disabled={busy !== null}
                  onClick={() => run(i, () => download(i))}
                  className="inline-flex items-center gap-1 font-semibold text-pitch-700 hover:text-pitch-900 disabled:opacity-50"
                >
                  <DownloadIcon className="h-3.5 w-3.5" />
                  {busy === i ? 'Saving…' : 'PNG'}
                </button>
              </figcaption>
            </figure>
          ))}
        </div>

        <aside className="space-y-5">
          <div className="rounded-2xl bg-white p-5 ring-1 ring-ink-100">
            <h2 className="text-xs font-bold uppercase tracking-widest text-ink-400">Caption</h2>
            <textarea
              readOnly
              value={caption}
              rows={14}
              className="mt-3 w-full resize-y rounded-xl border border-ink-200 bg-ink-50 p-3 text-sm text-ink-700"
            />
          </div>
          <div className="rounded-2xl bg-pitch-50 p-5 text-sm text-pitch-900 ring-1 ring-pitch-100">
            <h2 className="font-bold">Posting checklist</h2>
            <ol className="mt-2 list-decimal space-y-1 pl-5">
              <li>Upload all slides in order as one carousel post.</li>
              <li>Paste the caption; trim hashtags to the 5–10 most relevant.</li>
              <li>Put the article link in your bio (or a link-in-bio page).</li>
              <li>Reply to every comment in the first hour.</li>
              <li>
                Read the <Link to={`/post/${post.slug}`} className="font-semibold underline">full article</Link> before
                posting so you can answer questions.
              </li>
            </ol>
          </div>
        </aside>
      </div>
    </>
  )
}
