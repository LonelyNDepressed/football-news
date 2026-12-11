// Vite's BASE_URL is '/' locally and e.g. '/football-news/' on a GitHub Pages project site.
export const BASENAME = import.meta.env.BASE_URL.replace(/\/$/, '') || '/'
