import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAnimationFrame, useReducedMotion } from 'motion/react'
import { ARCHIVE_PHOTOS, type ArchivePhoto } from '../data/archivesData'
import { useCursor } from '../components/cursorContext'

interface ArchivesPageProps {
  photos?: ArchivePhoto[]
}

const DESKTOP_BREAKPOINT = 768
const DESKTOP_THUMB_W = 80
const DESKTOP_THUMB_GAP = 16
const DESKTOP_WAVE_RADIUS = 280
const DESKTOP_WAVE_PEAK = 64

const MOBILE_THUMB_H = 64
const MOBILE_THUMB_GAP = 12
const MOBILE_WAVE_RADIUS = 220
const MOBILE_WAVE_PEAK = 24

export function ArchivesPage({ photos = ARCHIVE_PHOTOS }: ArchivesPageProps) {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const shouldReduceMotion = useReducedMotion()
  const { setCursor, resetCursor } = useCursor()

  const initialRelParam = Number.parseInt(searchParams.get('rel') ?? '1', 10)
  const initialIndex = Number.isFinite(initialRelParam)
    ? Math.min(Math.max(initialRelParam - 1, 0), photos.length - 1)
    : 0

  const [activeIndex, setActiveIndex] = useState(initialIndex)
  const [viewport, setViewport] = useState(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1440,
    height: typeof window !== 'undefined' ? window.innerHeight : 900,
  }))

  const isMobile = viewport.width < DESKTOP_BREAKPOINT

  const desktopCardRefs = useRef<Array<HTMLSpanElement | null>>([])
  const mobileCardRefs = useRef<Array<HTMLSpanElement | null>>([])
  const mobileRailRef = useRef<HTMLDivElement>(null)

  const currentOffsetsRef = useRef<number[]>(photos.map(() => 0))
  const activeIndexRef = useRef(initialIndex)
  const touchStartXRef = useRef<number | null>(null)
  const hasScrolledInitialRef = useRef(false)

  // Deterministic precomputed layout metrics so zero DOM layout reads happen during scroll frames
  const desktopLayout = useMemo(() => {
    const heights = photos.map((p) => Math.round((DESKTOP_THUMB_W * p.height) / p.width))
    const firstH = heights[0] ?? 60
    const lastH = heights[heights.length - 1] ?? 60
    const padTop = viewport.height / 2 - firstH / 2
    const padBottom = viewport.height / 2 - lastH / 2

    const centersY: number[] = []
    let cursorY = padTop
    for (let i = 0; i < heights.length; i++) {
      centersY.push(cursorY + heights[i] / 2)
      cursorY += heights[i] + (i < heights.length - 1 ? DESKTOP_THUMB_GAP : 0)
    }

    return {
      heights,
      padTop,
      padBottom,
      totalHeight: cursorY + padBottom,
      centersY,
    }
  }, [photos, viewport.height])

  const mobileLayout = useMemo(() => {
    const widths = photos.map((p) => Math.round((MOBILE_THUMB_H * p.width) / p.height))
    const firstW = widths[0] ?? 50
    const lastW = widths[widths.length - 1] ?? 50
    const padLeft = viewport.width / 2 - firstW / 2
    const padRight = viewport.width / 2 - lastW / 2

    const centersX: number[] = []
    let cursorX = padLeft
    for (let i = 0; i < widths.length; i++) {
      centersX.push(cursorX + widths[i] / 2)
      cursorX += widths[i] + (i < widths.length - 1 ? MOBILE_THUMB_GAP : 0)
    }

    const totalStripWidth = cursorX + padRight
    const maxScroll = Math.max(0, totalStripWidth - viewport.width)

    return {
      widths,
      padLeft,
      padRight,
      totalStripWidth,
      maxScroll,
      scrollPageHeight: viewport.height + maxScroll,
      centersX,
    }
  }, [photos, viewport.height, viewport.width])

  const getTargetScrollForIndex = useCallback(
    (index: number) => {
      const clamped = Math.min(Math.max(index, 0), photos.length - 1)
      if (isMobile) {
        const centerX = mobileLayout.centersX[clamped] ?? 0
        return Math.min(Math.max(centerX - viewport.width / 2, 0), mobileLayout.maxScroll)
      }
      const centerY = desktopLayout.centersY[clamped] ?? 0
      return Math.max(0, centerY - viewport.height / 2)
    },
    [
      desktopLayout.centersY,
      isMobile,
      mobileLayout.centersX,
      mobileLayout.maxScroll,
      photos.length,
      viewport.height,
      viewport.width,
    ],
  )

  const scrollToIndex = useCallback(
    (index: number, behavior: ScrollBehavior = 'smooth') => {
      const targetTop = getTargetScrollForIndex(index)
      window.scrollTo({
        top: targetTop,
        behavior: shouldReduceMotion ? 'auto' : behavior,
      })
    },
    [getTargetScrollForIndex, shouldReduceMotion],
  )

  // Keep viewport metrics reactive
  useEffect(() => {
    const handleResize = () => {
      setViewport({
        width: window.innerWidth,
        height: window.innerHeight,
      })
    }
    window.addEventListener('resize', handleResize, { passive: true })
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // Jump cleanly to `?rel=N` on mount
  useEffect(() => {
    if (hasScrolledInitialRef.current) return
    hasScrolledInitialRef.current = true
    const targetTop = getTargetScrollForIndex(initialIndex)
    window.scrollTo({ top: targetTop, behavior: 'instant' })
    activeIndexRef.current = initialIndex
  }, [getTargetScrollForIndex, initialIndex])

  // Sync `?rel=` when deep link parameter changes via external navigation
  useEffect(() => {
    if (!Number.isFinite(initialRelParam)) return
    const nextIdx = Math.min(Math.max(initialRelParam - 1, 0), photos.length - 1)
    if (nextIdx !== activeIndexRef.current) {
      setActiveIndex(nextIdx)
      activeIndexRef.current = nextIdx
      scrollToIndex(nextIdx, 'instant')
    }
  }, [initialRelParam, photos.length, scrollToIndex])

  // Preload full-resolution archive frames in background so active swap has zero flicker
  useEffect(() => {
    photos.forEach((item) => {
      const fullImg = new Image()
      fullImg.src = item.src
    })
  }, [photos])

  // Convert horizontal wheel gestures into vertical scroll so trackpads feel natural
  useEffect(() => {
    const handleWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
        event.preventDefault()
        window.scrollBy(0, event.deltaX)
      }
    }
    window.addEventListener('wheel', handleWheel, { passive: false })
    return () => window.removeEventListener('wheel', handleWheel)
  }, [])

  // Touch horizontal swipe support on mobile to scrub the bottom strip
  useEffect(() => {
    if (!isMobile) return

    const handleTouchStart = (event: TouchEvent) => {
      if (event.touches.length !== 1) return
      touchStartXRef.current = event.touches[0].clientX
    }

    const handleTouchMove = (event: TouchEvent) => {
      if (touchStartXRef.current === null || event.touches.length !== 1) return
      const currentX = event.touches[0].clientX
      const deltaX = touchStartXRef.current - currentX
      touchStartXRef.current = currentX
      window.scrollBy(0, deltaX * 1.15)
    }

    const handleTouchEnd = () => {
      touchStartXRef.current = null
    }

    window.addEventListener('touchstart', handleTouchStart, { passive: true })
    window.addEventListener('touchmove', handleTouchMove, { passive: true })
    window.addEventListener('touchend', handleTouchEnd, { passive: true })
    return () => {
      window.removeEventListener('touchstart', handleTouchStart)
      window.removeEventListener('touchmove', handleTouchMove)
      window.removeEventListener('touchend', handleTouchEnd)
    }
  }, [isMobile])

  // Keyboard navigation (`ArrowDown`/`ArrowRight`, `ArrowUp`/`ArrowLeft`)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
        event.preventDefault()
        const nextIdx = Math.min(photos.length - 1, activeIndexRef.current + 1)
        scrollToIndex(nextIdx, 'smooth')
      } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
        event.preventDefault()
        const prevIdx = Math.max(0, activeIndexRef.current - 1)
        scrollToIndex(prevIdx, 'smooth')
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [photos.length, scrollToIndex])

  // Live RAF indexing loop: computes quadratic bell-curve wave & syncs closest-to-center index
  useAnimationFrame((_time, delta) => {

    const alpha = shouldReduceMotion ? 1 : 1 - Math.exp(-Math.min(delta, 50) / 55)
    const offsets = currentOffsetsRef.current
    const scrollY = window.scrollY

    let closestIdx = activeIndexRef.current
    let bestDistance = Number.POSITIVE_INFINITY

    if (!isMobile) {
      const vpCenterY = viewport.height / 2
      const centersY = desktopLayout.centersY
      const cardEls = desktopCardRefs.current

      for (let i = 0; i < centersY.length; i++) {
        const dist = Math.abs(centersY[i] - scrollY - vpCenterY)
        if (dist < bestDistance) {
          bestDistance = dist
          closestIdx = i
        }

        const targetOffset =
          !shouldReduceMotion && dist < DESKTOP_WAVE_RADIUS
            ? Math.pow(1 - dist / DESKTOP_WAVE_RADIUS, 2) * DESKTOP_WAVE_PEAK
            : 0

        const nextOffset = offsets[i] + (targetOffset - offsets[i]) * alpha
        offsets[i] = Math.abs(nextOffset) < 0.05 ? 0 : nextOffset

        const cardEl = cardEls[i]
        if (cardEl) {
          cardEl.style.transform = `translate3d(${offsets[i].toFixed(2)}px, 0, 0)`
        }
      }
    } else {
      const vpCenterX = viewport.width / 2
      const clampedScroll = Math.min(Math.max(scrollY, 0), mobileLayout.maxScroll)
      if (mobileRailRef.current) {
        mobileRailRef.current.style.transform = `translate3d(${(-clampedScroll).toFixed(2)}px, 0, 0)`
      }

      const centersX = mobileLayout.centersX
      const cardEls = mobileCardRefs.current

      for (let i = 0; i < centersX.length; i++) {
        const dist = Math.abs(centersX[i] - clampedScroll - vpCenterX)
        if (dist < bestDistance) {
          bestDistance = dist
          closestIdx = i
        }

        const targetLift =
          !shouldReduceMotion && dist < MOBILE_WAVE_RADIUS
            ? Math.pow(1 - dist / MOBILE_WAVE_RADIUS, 2) * MOBILE_WAVE_PEAK
            : 0

        const nextOffset = offsets[i] + (targetLift - offsets[i]) * alpha
        offsets[i] = Math.abs(nextOffset) < 0.05 ? 0 : nextOffset

        const cardEl = cardEls[i]
        if (cardEl) {
          cardEl.style.transform = `translate3d(0, ${(-offsets[i]).toFixed(2)}px, 0)`
        }
      }
    }

    if (closestIdx !== activeIndexRef.current) {
      activeIndexRef.current = closestIdx
      setActiveIndex(closestIdx)
      const relUrl = `/archives?rel=${closestIdx + 1}`
      if (window.location.pathname === '/archives') {
        window.history.replaceState(null, '', relUrl)
      }
    }
  })

  const activePhoto = photos[activeIndex] ?? photos[0]
  const formattedIndex = String(activeIndex + 1).padStart(2, '0')
  const formattedTotal = String(photos.length).padStart(2, '0')

  return (
    <div
      className="relative min-h-dvh w-full bg-[#f5f3f0] text-[#0C0C0C] selection:bg-[#0C0C0C] selection:text-[#f5f3f0]"
      style={
        isMobile
          ? { height: `${mobileLayout.scrollPageHeight}px` }
          : { minHeight: `${desktopLayout.totalHeight}px` }
      }
    >
      {/* Desktop Left Vertical Curved Indexing Strip (mirrors gregorcollienne.com/focus/) */}
      {!isMobile && (
        <aside
          aria-label="Archive photo index strip"
          className="relative z-20 px-4"
          style={{
            paddingTop: `${desktopLayout.padTop}px`,
            paddingBottom: `${desktopLayout.padBottom}px`,
          }}
        >
          <div className="flex flex-col gap-4">
            {photos.map((item, idx) => {
              const thumbH = desktopLayout.heights[idx] ?? 60
              const isActive = idx === activeIndex
              return (
                <button
                  key={item.id}
                  type="button"
                  data-index={item.index}
                  aria-label={`View frame ${item.index}: ${item.title}`}
                  aria-current={isActive ? 'true' : undefined}
                  onClick={() => scrollToIndex(idx, 'smooth')}
                  onMouseEnter={() => setCursor({ hover: true })}
                  onMouseLeave={resetCursor}
                  className="block w-[80px] cursor-pointer text-left focus:outline-none"
                  style={{ height: `${thumbH}px` }}
                >
                  <span
                    ref={(el) => {
                      desktopCardRefs.current[idx] = el
                    }}
                    className="block h-full w-full overflow-hidden bg-[#e8e5e0] will-change-transform"
                  >
                    <img
                      src={item.thumbSrc}
                      alt={item.alt}
                      width={DESKTOP_THUMB_W}
                      height={thumbH}
                      loading={idx < 10 ? 'eager' : 'lazy'}
                      decoding="async"
                      className="block h-full w-full object-cover"
                    />
                  </span>
                </button>
              )
            })}
          </div>
        </aside>
      )}

      {/* Mobile Bottom Horizontal Indexing Strip */}
      {isMobile && (
        <aside
          aria-label="Archive photo index strip"
          className="pointer-events-none fixed right-0 bottom-12 left-0 z-20 overflow-visible"
        >
          <div
            ref={mobileRailRef}
            className="pointer-events-auto flex flex-row items-end gap-3 will-change-transform"
            style={{
              width: `${mobileLayout.totalStripWidth}px`,
              paddingLeft: `${mobileLayout.padLeft}px`,
              paddingRight: `${mobileLayout.padRight}px`,
            }}
          >
            {photos.map((item, idx) => {
              const thumbW = mobileLayout.widths[idx] ?? 50
              const isActive = idx === activeIndex
              return (
                <button
                  key={item.id}
                  type="button"
                  data-index={item.index}
                  aria-label={`View frame ${item.index}: ${item.title}`}
                  aria-current={isActive ? 'true' : undefined}
                  onClick={() => scrollToIndex(idx, 'smooth')}
                  className="block shrink-0 cursor-pointer focus:outline-none"
                  style={{ width: `${thumbW}px`, height: `${MOBILE_THUMB_H}px` }}
                >
                  <span
                    ref={(el) => {
                      mobileCardRefs.current[idx] = el
                    }}
                    className="block h-full w-full overflow-hidden bg-[#e8e5e0] will-change-transform"
                  >
                    <img
                      src={item.thumbSrc}
                      alt={item.alt}
                      width={thumbW}
                      height={MOBILE_THUMB_H}
                      loading={idx < 10 ? 'eager' : 'lazy'}
                      decoding="async"
                      className="block h-full w-full object-cover"
                    />
                  </span>
                </button>
              )
            })}
          </div>
        </aside>
      )}

      {/* Centered Fixed Large Focus Photo Stage */}
      <main
        aria-label="Active archive photograph"
        className="pointer-events-none fixed left-1/2 z-10 -translate-x-1/2"
        style={
          isMobile
            ? {
                top: '76px',
                width: 'calc(100vw - 32px)',
                height: 'calc(100dvh - 216px)',
              }
            : {
                top: '64px',
                width: 'calc(100vw - 352px)',
                height: 'calc(100vh - 128px)',
              }
        }
      >
        {photos.map((item, idx) => {
          const isActive = idx === activeIndex
          return (
            <figure
              key={item.id}
              data-focus-index={item.index}
              aria-hidden={!isActive}
              className={`absolute inset-0 m-0 flex items-center justify-center ${
                isActive ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <div className="relative inline-flex max-h-full max-w-full items-center justify-center">
                <img
                  src={item.src}
                  alt={item.alt}
                  width={item.width}
                  height={item.height}
                  loading={Math.abs(idx - activeIndex) <= 3 || idx < 6 ? 'eager' : 'lazy'}
                  decoding="async"
                  className="block h-auto w-auto select-none object-contain"
                  style={
                    isMobile
                      ? {
                          maxHeight: 'calc(100dvh - 216px)',
                          maxWidth: 'calc(100vw - 32px)',
                        }
                      : {
                          maxHeight: 'calc(100vh - 128px)',
                          maxWidth: 'calc(100vw - 352px)',
                        }
                  }
                />

                {/* Vertical rotated edge caption matching `.fs-media__caption` */}
                {!isMobile && (
                  <figcaption
                    className="pointer-events-none absolute top-0 -right-5 h-full text-center font-sans text-[12px] font-normal tracking-normal text-[#0C0C0C]/70"
                    style={{
                      writingMode: 'vertical-rl',
                      transform: 'rotate(180deg)',
                    }}
                  >
                    {item.title} — {item.location}, {item.year}
                  </figcaption>
                )}
              </div>
            </figure>
          )
        })}
      </main>

      {/* Bottom Centered Back Button & Bottom-Right Frame Readout */}
      <div className="pointer-events-none fixed bottom-4 left-1/2 z-30 -translate-x-1/2">
        <button
          type="button"
          onClick={() => {
            resetCursor()
            navigate('/#work')
          }}
          onMouseEnter={() => setCursor({ hover: true })}
          onMouseLeave={resetCursor}
          className="pointer-events-auto cursor-pointer font-extrabold uppercase tracking-[0.02em] text-[#0C0C0C] transition-opacity duration-200 hover:opacity-55 text-[18px] leading-none sm:text-[clamp(20px,2.2vw,30px)]"
        >
          Back
        </button>
      </div>

      {/* Subtle active index indicator */}
      <div className="pointer-events-none fixed right-5 bottom-4 z-30 hidden items-baseline gap-3 text-xs font-medium uppercase tracking-[0.14em] text-[#0C0C0C]/65 sm:flex">
        <span>{activePhoto?.category}</span>
        <span aria-hidden="true">/</span>
        <span className="tabular-nums text-[#0C0C0C]">
          {formattedIndex} — {formattedTotal}
        </span>
      </div>
    </div>
  )
}
