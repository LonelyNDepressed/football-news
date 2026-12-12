import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom/server'
import App from './App.jsx'
import { BASENAME } from './lib/basename.js'
import { primePageData } from './lib/pageData.js'

export { allRoutes, headTags } from './lib/meta.js'
export { POSTS } from './data/posts.js'
export { CATEGORIES } from './data/categories.js'
export { SITE } from './config.js'

export function render(pathname, pageData) {
  if (pageData) primePageData(pageData.key, pageData.data)
  const location = BASENAME === '/' ? pathname : BASENAME + pathname
  return renderToString(
    <StrictMode>
      <StaticRouter location={location} basename={BASENAME}>
        <App />
      </StaticRouter>
    </StrictMode>,
  )
}
