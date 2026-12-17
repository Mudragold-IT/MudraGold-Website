import { Route, Routes, useLocation } from 'react-router-dom'
import { pages } from './lib/content'
import { PageView } from './pages/PageView'
import { PostView } from './pages/PostView'
import { NotFound } from './pages/NotFound'
import { Layout } from './components/Layout'
import type { Lang } from './lib/i18n'

function langOf(path: string): Lang {
  return path === '/hi' || path.startsWith('/hi/') ? 'hi' : 'en'
}

export function App() {
  const { pathname } = useLocation()
  return (
    <Layout>
      <Routes>
        {pages.map((page) => (
          <Route key={page.route} path={page.route} element={<PageView page={page} />} />
        ))}
        <Route path="/blog/:slug" element={<PostView lang={langOf(pathname)} />} />
        <Route path="*" element={<NotFound lang={langOf(pathname)} />} />
      </Routes>
    </Layout>
  )
}
