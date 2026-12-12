import { useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import Header from './components/Header.jsx'
import Footer from './components/Footer.jsx'
import HomePage from './pages/HomePage.jsx'
import CategoryPage from './pages/CategoryPage.jsx'
import PostPage from './pages/PostPage.jsx'
import StudioPage from './pages/StudioPage.jsx'
import AboutPage from './pages/AboutPage.jsx'
import SearchPage from './pages/SearchPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import PrivacyPage from './pages/PrivacyPage.jsx'
import ScoresPage from './pages/ScoresPage.jsx'
import TablesPage from './pages/TablesPage.jsx'
import TablePage from './pages/TablePage.jsx'
import NewsPage from './pages/NewsPage.jsx'
import TeamsPage from './pages/TeamsPage.jsx'
import TeamPage from './pages/TeamPage.jsx'
import { metaFor } from './lib/meta.js'
import { loadAdSense } from './lib/adsense.js'

function useRouteEffects() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
    const meta = metaFor(pathname)
    document.title = meta.title
    document.querySelector('meta[name="description"]')?.setAttribute('content', meta.description)
  }, [pathname])
}

export default function App() {
  useRouteEffects()
  useEffect(loadAdSense, [])

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/category/:slug" element={<CategoryPage />} />
          <Route path="/post/:slug" element={<PostPage />} />
          <Route path="/studio" element={<StudioPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/scores" element={<ScoresPage />} />
          <Route path="/tables" element={<TablesPage />} />
          <Route path="/tables/:slug" element={<TablePage />} />
          <Route path="/news" element={<NewsPage />} />
          <Route path="/teams" element={<TeamsPage />} />
          <Route path="/teams/:slug" element={<TeamPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}
