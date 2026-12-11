import { POSTS } from '../data/posts.js'
import { getCategory } from '../data/categories.js'

// Ranks posts by how many query terms they contain, weighting title hits highest.
export function searchPosts(query) {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (terms.length === 0) return []

  return POSTS.map((post) => {
    const title = post.title.toLowerCase()
    const meta = `${post.excerpt} ${getCategory(post.category).name}`.toLowerCase()
    const body = post.body.toLowerCase()
    let score = 0
    for (const t of terms) {
      if (title.includes(t)) score += 5
      else if (meta.includes(t)) score += 3
      else if (body.includes(t)) score += 1
      else return { post, score: 0 }
    }
    return { post, score }
  })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || b.post.date.localeCompare(a.post.date))
    .map((r) => r.post)
}
