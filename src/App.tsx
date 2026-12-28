import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { Suspense, lazy, useEffect } from 'react'
import { Layout } from './components/Layout'
import { LoadingState } from './components/LoadingState'

const HomePage = lazy(() => import('./pages/HomePage').then((mod) => ({ default: mod.HomePage })))
const EncyclopediaPage = lazy(() =>
  import('./pages/EncyclopediaPage').then((mod) => ({ default: mod.EncyclopediaPage })),
)
const YesterdayBookPage = lazy(() =>
  import('./pages/YesterdayBookPage').then((mod) => ({ default: mod.YesterdayBookPage })),
)
const StoryReaderPage = lazy(() =>
  import('./pages/StoryReaderPage').then((mod) => ({ default: mod.StoryReaderPage })),
)
const CodexPage = lazy(() => import('./pages/CodexPage').then((mod) => ({ default: mod.CodexPage })))
const PersonDossierPage = lazy(() =>
  import('./pages/PersonDossierPage').then((mod) => ({ default: mod.PersonDossierPage })),
)
const DirectoryPage = lazy(() => import('./pages/DirectoryPage').then((mod) => ({ default: mod.DirectoryPage })))

function ScrollManager() {
  const location = useLocation()
  useEffect(() => {
    const params = new URLSearchParams(location.search)
    const section = params.get('section')
    if (section) {
      let tries = 0
      let timer = 0
      const scrollToSection = () => {
        const target = document.getElementById(section)
        if (target) {
          target.scrollIntoView({ behavior: 'auto', block: 'start' })
          return
        }
        tries += 1
        if (tries < 24) timer = window.setTimeout(scrollToSection, 50)
      }
      timer = window.setTimeout(scrollToSection, 40)
      return () => window.clearTimeout(timer)
    }
    window.scrollTo(0, 0)
    return undefined
  }, [location.pathname, location.search])
  return null
}

export default function App() {
  return (
    <>
      <ScrollManager />
      <Suspense fallback={<LoadingState />}>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/encyclopedia" element={<EncyclopediaPage />} />
            <Route path="/encyclopedia/:chapterSlug" element={<EncyclopediaPage />} />
            <Route path="/yesterday-book" element={<YesterdayBookPage />} />
            <Route path="/yesterday-book/:storySlug" element={<StoryReaderPage />} />
            <Route path="/codex" element={<CodexPage />} />
            <Route path="/codex/person/:slug" element={<PersonDossierPage />} />
            <Route path="/directory" element={<DirectoryPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </Suspense>
    </>
  )
}
