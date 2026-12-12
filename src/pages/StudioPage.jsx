import { useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import InstagramSlide from '../components/InstagramSlide.jsx'
import { CopyIcon, DownloadIcon } from '../components/Icons.jsx'
import { EmptyState, Freshness, SampleBanner } from '../components/live.jsx'
import { CATEGORIES, getCategory } from '../data/categories.js'
import { getPost, latestPosts, getPostsByCategory } from '../data/posts.js'
import { SNAPSHOT } from '../data/live.js'
import { buildCaption, buildCarousel } from '../lib/instagram.js'
import { DAILY_POST_TYPES, buildDailyPost, compsWith } from '../lib/dataPosts.js'
import { nodeToPng, triggerDownload } from '../lib/exportImage.js'
import { useMounted } from '../lib/useMounted.js'

const SLIDE_LABELS = {
  cover: 'Cover',
  stat: 'Stat',
  point: 'Key point',
  matches: 'Matches',
  rows: 'Table',
  cta: 'Call to action',
}

const hasLiveData = SNAPSHOT.matches.length > 0 || Object.keys(SNAPSHOT.standings).length > 0

export default function StudioPage() {
  // The prerendered HTML can't know the query string, so render the tool after mount.
  const mounted = useMounted()
  return (
    <div className="mx-auto max-w-6xl px-4 pt-8">
      <h1 className="font-display text-3xl text-ink-900 sm:text-4xl">Instagram Studio</h1>
      <p className="mt-2 max-w-2xl text-ink-500">
        Fresh posts every day from live data, plus a carousel for every article. Download the 1080×1080 slides, copy
        the caption, and post.
      </p>
      {import.meta.env.VITE_PREVIEW && (
        <p className="mt-4 rounded-xl bg-sky-50 px-4 py-2 text-sm text-sky-900 ring-1 ring-sky-200">
          This is a preview: the PNG download buttons only work on the live site.
        </p>
      )}
      {mounted ? <Studio /> : <p className="mt-8 text-ink-400">Loading studio…</p>}
    </div>
  )
}

function Studio() {
  const [params, setParams] = useSearchParams()
  const mode = params.get('post') ? 'articles' : params.get('mode') || (hasLiveData ? 'daily' : 'articles')

  const tab = (active) =>
    `rounded-full px-4 py-2 text-sm font-semibold transition ${
      active ? 'bg-ink-900 text-white' : 'bg-white text-ink-600 ring-1 ring-ink-200 hover:bg-ink-50'
    }`

  return (
    <>
      <div className="mt-6 flex flex-wrap gap-2" role="tablist">
        <button type="button" role="tab" aria-selected={mode === 'daily'} className={tab(mode === 'daily')} onClick={() => setParams({ mode: 'daily' })}>
          Daily posts (live data)
        </button>
        <button type="button" role="tab" aria-selected={mode === 'articles'} className={tab(mode === 'articles')} onClick={() => setParams({ mode: 'articles' })}>
          Article carousels
        </button>
      </div>
      {mode === 'daily' ? <DailyStudio params={params} setParams={setParams} /> : <ArticleStudio params={params} setParams={setParams} />}
    </>
  )
}

const selectClass =
  'mt-1 block w-full rounded-xl border border-ink-200 bg-white px-3 py-2 text-sm focus:border-pitch-500 focus:outline-none'

function DailyStudio({ params, setParams }) {
  const type = DAILY_POST_TYPES.find((t) => t.id === params.get('type')) || DAILY_POST_TYPES[0]
  const comps = type.needsComp ? compsWith(type.id, SNAPSHOT) : []
  const comp = comps.find((c) => c.code === params.get('comp'))?.code || comps[0]?.code
  const post = useMemo(() => buildDailyPost(type.id, SNAPSHOT, { comp }), [type.id, comp])
  const update = (next) => setParams({ mode: 'daily', type: type.id, ...(comp ? { comp } : {}), ...next })

  return (
    <>
      <div className="mt-4 space-y-3">
        <SampleBanner />
        <Freshness iso={SNAPSHOT.generatedAt} label="Live data updated" />
      </div>
      <Workbench
        key={`${type.id}-${comp}`}
        slides={post?.slides || []}
        caption={post?.caption || ''}
        accent={type.accent}
        filenameBase={post?.filename || type.id}
        controls={
          <>
            <label className="flex-1">
              <span className="text-xs font-bold uppercase tracking-widest text-ink-400">Post</span>
              <select value={type.id} onChange={(e) => setParams({ mode: 'daily', type: e.target.value })} className={selectClass}>
                {DAILY_POST_TYPES.map((t) => (
                  <option key={t.id} value={t.id}>{t.label}</option>
                ))}
              </select>
            </label>
            {type.needsComp && comps.length > 0 && (
              <label className="flex-1">
                <span className="text-xs font-bold uppercase tracking-widest text-ink-400">League</span>
                <select value={comp} onChange={(e) => update({ comp: e.target.value })} className={selectClass}>
                  {comps.map((c) => (
                    <option key={c.code} value={c.code}>{c.name}</option>
                  ))}
                </select>
              </label>
            )}
          </>
        }
        empty={
          <EmptyState title="Nothing to post yet">
            This post fills itself from the live data feed. Once the feed has run (every 15 minutes), it&apos;s ready.
          </EmptyState>
        }
        checklist={[
          'Post results in the evening, fixtures in the morning, tables after each matchday.',
          'Double-check any score that looks surprising against an official source before posting.',
        ]}
      />
    </>
  )
}

function ArticleStudio({ params, setParams }) {
  const post = getPost(params.get('post')) || latestPosts()[0]
  const slides = useMemo(() => buildCarousel(post), [post])
  const caption = useMemo(() => buildCaption(post), [post])

  return (
    <Workbench
      key={post.slug}
      slides={slides}
      caption={caption}
      accent={getCategory(post.category).color}
      filenameBase={post.slug}
      controls={
        <label className="flex-1">
          <span className="text-xs font-bold uppercase tracking-widest text-ink-400">Article</span>
          <select value={post.slug} onChange={(e) => setParams({ post: e.target.value })} className={selectClass}>
            {CATEGORIES.map((c) => (
              <optgroup key={c.slug} label={c.name}>
                {getPostsByCategory(c.slug).map((p) => (
                  <option key={p.slug} value={p.slug}>{p.title}</option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
      }
      checklist={[
        <>
          Read the <Link to={`/post/${post.slug}`} className="font-semibold underline">full article</Link> so you can
          answer questions in the comments.
        </>,
      ]}
    />
  )
}

function Workbench({ slides, caption, accent, filenameBase, controls, empty, checklist = [] }) {
  const refs = useRef([])
  const [busy, setBusy] = useState(null)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState('')

  async function download(i) {
    const dataUrl = await nodeToPng(refs.current[i])
    triggerDownload(dataUrl, `${filenameBase}-${String(i + 1).padStart(2, '0')}.png`)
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
    'inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60'

  return (
    <>
      <div className="mt-4 flex flex-col gap-3 rounded-2xl bg-white p-4 ring-1 ring-ink-100 sm:flex-row sm:items-end">
        {controls}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy !== null || slides.length === 0}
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
          <button
            type="button"
            disabled={!caption}
            onClick={copyCaption}
            className={`${btn} bg-ink-900 text-white hover:bg-ink-800`}
          >
            <CopyIcon className="h-4 w-4" />
            {copied ? 'Copied ✓' : 'Copy caption'}
          </button>
        </div>
      </div>

      {error && <p className="mt-3 rounded-xl bg-rose-50 px-4 py-2 text-sm text-rose-700">{error}</p>}

      {slides.length === 0 ? (
        <div className="mt-6">{empty}</div>
      ) : (
        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {slides.map((slide, i) => (
              <figure key={i}>
                <div className="overflow-hidden rounded-xl shadow-md ring-1 ring-ink-200">
                  <InstagramSlide ref={(el) => (refs.current[i] = el)} slide={slide} accent={accent} />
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
                <li>Paste the caption; trim hashtags to the most relevant.</li>
                <li>Keep the site link in your bio.</li>
                <li>Reply to every comment in the first hour.</li>
                {checklist.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ol>
            </div>
          </aside>
        </div>
      )}
    </>
  )
}
