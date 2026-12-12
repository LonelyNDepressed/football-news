// The snapshot written by scripts/fetch-data.js. It's bundled at build time, so
// every prerendered page ships with the data that was current when it was built.
// If the file doesn't exist yet (fresh clone, no data run), pages show empty states.
const files = import.meta.glob('./live.generated.json', { eager: true, import: 'default' })

const EMPTY = {
  generatedAt: null,
  sample: false,
  updated: { matches: null, standings: null, scorers: null, news: null },
  matches: [],
  standings: {},
  scorers: {},
  news: [],
  teams: [],
}

export const SNAPSHOT = { ...EMPTY, ...files['./live.generated.json'] }
