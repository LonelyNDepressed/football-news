// Builds the per-team JSON each team hub loads, from the build caches.
import fs from 'node:fs'
import path from 'node:path'
import { mergeMatches, teamMatches } from './teams.js'

export function loadTeamCaches(root) {
  const read = (f) => {
    const file = path.join(root, '.cache', f)
    return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null
  }
  return { teamsCache: read('teams-cache.json'), teamNews: read('team-news.json') }
}

export function teamPageData({ teamsCache, teamNews }, windowMatches) {
  const out = {}
  if (!teamsCache?.teams) return out
  const matches = mergeMatches(teamsCache.seasonMatches || [], windowMatches || [])
  for (const team of teamsCache.teams) {
    const news = teamNews?.teams?.[team.slug]
    out[team.slug] = {
      team,
      matches: teamMatches(matches, team.id),
      news: news?.items || [],
      newsUpdated: news?.fetchedAt || null,
    }
  }
  return out
}
