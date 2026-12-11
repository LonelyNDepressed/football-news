import { describe, expect, it } from 'vitest'
import { POSTS, getRelatedPosts, latestPosts } from '../data/posts.js'
import { CATEGORIES, getCategory } from '../data/categories.js'
import { CATEGORY_STYLES } from './categoryStyles.js'
import { parseBody } from './renderBody.jsx'
import { buildCaption, buildCarousel } from './instagram.js'
import { CAROUSEL_COPY } from '../data/carouselCopy.js'
import { allRoutes, headTags, metaFor } from './meta.js'
import { searchPosts } from './search.js'
import { formatDate } from './format.js'

describe('content integrity', () => {
  it('has unique, URL-safe post slugs', () => {
    const slugs = POSTS.map((p) => p.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
    for (const s of slugs) expect(s).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
  })

  it('gives every post a known category, valid date, and Instagram card', () => {
    for (const p of POSTS) {
      expect(getCategory(p.category), p.slug).toBeDefined()
      expect(p.date, p.slug).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(p.card.stat, p.slug).toBeTruthy()
      expect(p.card.label, p.slug).toBeTruthy()
      expect(p.excerpt.length, p.slug).toBeLessThan(200)
    }
  })

  it('has at least two posts in every category, and a style for every category color', () => {
    for (const c of CATEGORIES) {
      expect(POSTS.filter((p) => p.category === c.slug).length, c.slug).toBeGreaterThanOrEqual(2)
      expect(CATEGORY_STYLES[c.color], c.color).toBeDefined()
    }
  })

  it('sorts latest posts newest first and never relates a post to itself', () => {
    const latest = latestPosts()
    for (let i = 1; i < latest.length; i++) expect(latest[i - 1].date >= latest[i].date).toBe(true)
    for (const p of POSTS) expect(getRelatedPosts(p).some((r) => r.slug === p.slug)).toBe(false)
  })
})

describe('parseBody', () => {
  it('parses headings, paragraphs, and bullet lists', () => {
    const blocks = parseBody('Intro line one\nline two.\n\n## Heading\n\n- a\n- b\n\n## Next\nInline para.')
    expect(blocks).toEqual([
      { type: 'p', text: 'Intro line one line two.' },
      { type: 'h2', text: 'Heading' },
      { type: 'ul', items: ['a', 'b'] },
      { type: 'h2', text: 'Next' },
      { type: 'p', text: 'Inline para.' },
    ])
  })
})

describe('Instagram carousel', () => {
  it('has hand-written slide copy for every article that fits on a slide', () => {
    for (const p of POSTS) {
      const copy = CAROUSEL_COPY[p.slug]
      expect(copy, p.slug).toBeDefined()
      for (const pt of copy) {
        expect(pt.heading.length, `${p.slug}: ${pt.heading}`).toBeLessThanOrEqual(48)
        expect(pt.text.length, `${p.slug}: ${pt.text}`).toBeLessThanOrEqual(150)
      }
    }
    for (const slug of Object.keys(CAROUSEL_COPY)) expect(POSTS.some((p) => p.slug === slug), slug).toBe(true)
  })

  it('builds cover, stat, up to five points, and a CTA for every post', () => {
    for (const p of POSTS) {
      const slides = buildCarousel(p)
      expect(slides[0].type).toBe('cover')
      expect(slides[1].type).toBe('stat')
      expect(slides.at(-1).type).toBe('cta')
      const points = slides.filter((s) => s.type === 'point')
      expect(points.length).toBeGreaterThan(0)
      expect(points.length).toBeLessThanOrEqual(5)
      slides.forEach((s, i) => {
        expect(s.index).toBe(i + 1)
        expect(s.total).toBe(slides.length)
      })
    }
  })

  it('writes a caption within Instagram limits (2,200 chars, 30 hashtags)', () => {
    for (const p of POSTS) {
      const caption = buildCaption(p)
      expect(caption.length).toBeLessThanOrEqual(2200)
      expect((caption.match(/#\w+/g) || []).length).toBeLessThanOrEqual(30)
      expect(caption).toContain(p.title)
    }
  })
})

describe('search', () => {
  it('ranks title matches first and requires every term', () => {
    expect(searchPosts('offside')[0].slug).toBe('offside-rule-explained-simply')
    expect(searchPosts('messi ronaldo')[0].slug).toBe('messi-vs-ronaldo-goat-debate')
    expect(searchPosts('offside zzzznotaword')).toEqual([])
    expect(searchPosts('   ')).toEqual([])
  })
})

describe('meta and routes', () => {
  it('lists every post and category as a route', () => {
    const routes = allRoutes()
    for (const p of POSTS) expect(routes).toContain(`/post/${p.slug}/`)
    for (const c of CATEGORIES) expect(routes).toContain(`/category/${c.slug}/`)
  })

  it('gives posts article metadata and unknown pages noindex', () => {
    const post = POSTS[0]
    expect(metaFor(`/post/${post.slug}/`).title).toContain(post.title)
    expect(metaFor(`/post/${post.slug}`).type).toBe('article')
    expect(metaFor('/post/nope/').noindex).toBe(true)
    expect(metaFor('/studio/').noindex).toBe(true)
  })

  it('escapes HTML in head tags', () => {
    const head = headTags('/', 'https://example.com/x"><script>')
    expect(head).not.toContain('"><script>')
  })
})

it('formats dates without depending on locale', () => {
  expect(formatDate('2026-03-04')).toBe('March 4, 2026')
})
