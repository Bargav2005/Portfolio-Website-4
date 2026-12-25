import { useEffect, useRef, useState } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { MotionConfig } from 'motion/react'
import { CursorProvider } from './components/CustomCursor'
import { FloatingMenu } from './components/FloatingMenu'
import { GrainOverlay } from './components/GrainOverlay'
import { HeroSection } from './components/HeroSection'
import { PageLoader } from './components/PageLoader'
import { RouteTransition } from './components/RouteTransition'
import { ShowcaseIndexSection } from './components/ShowcaseIndexSection'
import { SiteFooter } from './components/SiteFooter'
import { AboutPage } from './pages/AboutPage'
import { ArchivesPage } from './pages/ArchivesPage'

function HomePage({
  heroReady,
  onReplayIntro,
}: {
  heroReady: boolean
  onReplayIntro: () => void
}) {
  const location = useLocation()
  const isFirstHashRef = useRef(true)

  useEffect(() => {
    if (!location.hash) {
      if (isFirstHashRef.current) {
        isFirstHashRef.current = false
      }
      return
    }
    const targetId = location.hash.slice(1)
    const behavior: ScrollBehavior = isFirstHashRef.current ? 'instant' : 'smooth'
    isFirstHashRef.current = false
    const timer = window.setTimeout(() => {
      document.getElementById(targetId)?.scrollIntoView({ behavior })
    }, 40)
    return () => window.clearTimeout(timer)
  }, [location.hash])

  return (
    <>
      <FloatingMenu brandName="Jayathra" heroId="hero" />

      <main className="relative">
        <HeroSection revealReady={heroReady} onReplayIntro={onReplayIntro} />

        {/* Dulcedo-inspired Category Showcase (second page down from Hero) */}
        <ShowcaseIndexSection photographerName="Jayathra" />
      </main>

      <SiteFooter brandName="Jayathra" />
    </>
  )
}

function AboutRoute() {
  return (
    <>
      <FloatingMenu brandName="Jayathra" forceShow hideRightPill />
      <AboutPage />
    </>
  )
}

function ArchivesRoute() {
  return (
    <>
      <FloatingMenu brandName="Jayathra" forceShow hideRightPill />
      <ArchivesPage />
    </>
  )
}

export function App() {
  const [loaderKey, setLoaderKey] = useState(0)
  const [heroReady, setHeroReady] = useState(false)

  const handleReplay = () => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    setHeroReady(false)
    setLoaderKey((k) => k + 1)
  }

  return (
    <MotionConfig reducedMotion="user">
      <CursorProvider>
        <BrowserRouter>
          <PageLoader
            key={loaderKey}
            brandName="Jayathra"
            words={['Capturing', 'stories']}
            onRevealStart={() => setHeroReady(true)}
          />
          <GrainOverlay />
          <RouteTransition>
            {(displayLocation) => (
              <Routes location={displayLocation}>
                <Route
                  path="/"
                  element={<HomePage heroReady={heroReady} onReplayIntro={handleReplay} />}
                />
                <Route path="/about" element={<AboutRoute />} />
                <Route path="/archives" element={<ArchivesRoute />} />
              </Routes>
            )}
          </RouteTransition>
        </BrowserRouter>
      </CursorProvider>
    </MotionConfig>
  )
}

export default App
