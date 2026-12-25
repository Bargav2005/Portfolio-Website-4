import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, useAnimationFrame, useReducedMotion } from 'motion/react'
import { ARCHIVE_PHOTOS, type ArchivePhoto } from '../data/archivesData'
import { useCursor } from '../components/cursorContext'

interface ArchivesPageProps {
  backdropText?: string
  photos?: ArchivePhoto[]
}

interface GridCell {
  key: string
  cycle: number
  slotInCycle: number
  photo: ArchivePhoto
}

const DESKTOP_BREAKPOINT = 768
const INITIAL_CYCLES = 2
const EASE_REVEAL: [number, number, number, number] = [0.22, 1, 0.36, 1]

export function ArchivesPage({
  backdropText = 'Archives',
  photos = ARCHIVE_PHOTOS,
}: ArchivesPageProps) {
  const navigate = useNavigate()
  const shouldReduceMotion = useReducedMotion()
  const { setCursor, resetCursor } = useCursor()

  const [cycleCount, setCycleCount] = useState(INITIAL_CYCLES)
  const [viewportWidth, setViewportWidth] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1440,
  )

  const isDesktop = viewportWidth >= DESKTOP_BREAKPOINT
  const columnCount = isDesktop ? 5 : 3

  // Ensure each repeated cycle length is divisible by columnCount so staggered columns never jump
  const cyclePhotos = useMemo(() => {
    const usableCount = Math.floor(photos.length / columnCount) * columnCount
    return usableCount > 0 ? photos.slice(0, usableCount) : photos
  }, [columnCount, photos])

  const cells = useMemo<GridCell[]>(() => {
    const list: GridCell[] = []
    for (let c = 0; c < cycleCount; c++) {
      for (let i = 0; i < cyclePhotos.length; i++) {
        list.push({
          key: `c${c}-${i}-${cyclePhotos[i].id}`,
          cycle: c,
          slotInCycle: i,
          photo: cyclePhotos[i],
        })
      }
    }
    return list
  }, [cycleCount, cyclePhotos])

  const spacerRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const smoothScrollYRef = useRef(0)
  const lastSpacerHeightRef = useRef(0)
  const appendPendingRef = useRef(false)

  useEffect(() => {
    const handleResize = () => {
      setViewportWidth(window.innerWidth)
    }
    window.addEventListener('resize', handleResize, { passive: true })
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // Start cleanly at scroll top when entering `/archives`
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    smoothScrollYRef.current = 0
  }, [])

  // Release endless-append lock once the new cycle mounts
  useLayoutEffect(() => {
    appendPendingRef.current = false
  }, [cycleCount])

  // Continuous inertial scroll + endless cycle appending
  useAnimationFrame((_time, delta) => {
    const stageEl = stageRef.current
    const spacerEl = spacerRef.current
    if (!stageEl || !spacerEl) return

    const stageHeight = stageEl.offsetHeight
    if (isDesktop) {
      if (Math.abs(stageHeight - lastSpacerHeightRef.current) > 1) {
        lastSpacerHeightRef.current = stageHeight
        spacerEl.style.height = `${stageHeight}px`
      }
    } else if (lastSpacerHeightRef.current !== 0) {
      lastSpacerHeightRef.current = 0
      spacerEl.style.removeProperty('height')
      stageEl.style.removeProperty('transform')
    }

    const rawScrollY = window.scrollY
    const alpha =
      shouldReduceMotion || !isDesktop ? 1 : 1 - Math.exp(-Math.min(delta, 50) / 110)

    if (isDesktop) {
      const nextY = smoothScrollYRef.current + (rawScrollY - smoothScrollYRef.current) * alpha
      smoothScrollYRef.current = Math.abs(rawScrollY - nextY) < 0.1 ? rawScrollY : nextY
      stageEl.style.transform = `translate3d(0, ${(-smoothScrollYRef.current).toFixed(2)}px, 0)`
    }

    const activeScrollY = isDesktop ? Math.max(rawScrollY, smoothScrollYRef.current) : rawScrollY
    const distanceRemaining = stageHeight - (activeScrollY + window.innerHeight)

    if (distanceRemaining <= 1400 && !appendPendingRef.current) {
      appendPendingRef.current = true
      setCycleCount((prev) => prev + 1)
    }
  })

  return (
    <div
      ref={spacerRef}
      className="relative min-h-dvh w-full bg-[#f5f3f0] text-[#0C0C0C] selection:bg-[#0C0C0C] selection:text-[#f5f3f0]"
    >
      {/* Fixed Centered "ARCHIVES" Wordmark Behind the Endless Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-1/2 left-1/2 z-[1] w-max max-w-[88vw] -translate-x-1/2 -translate-y-1/2 select-none"
        style={{ perspective: '1000px' }}
      >
        <motion.div
          initial={
            shouldReduceMotion
              ? { opacity: 1 }
              : { opacity: 0, y: '38%', rotateX: -32, filter: 'blur(10px)' }
          }
          animate={{ opacity: 1, y: '0%', rotateX: 0, filter: 'blur(0px)' }}
          transition={{
            duration: shouldReduceMotion ? 0.01 : 0.78,
            delay: shouldReduceMotion ? 0 : 0.15,
            ease: EASE_REVEAL,
          }}
          className="text-center font-['Barlow_Condensed',sans-serif] text-[clamp(56px,7.8vw,124px)] font-extrabold uppercase leading-none tracking-[0.04em] text-[#0C0C0C] will-change-transform"
          style={{
            transformStyle: 'preserve-3d',
            transformOrigin: 'center center',
          }}
        >
          {backdropText}
        </motion.div>
      </div>

      {/* Inertial Scrolling Photo Stage Above Wordmark */}
      <div
        ref={stageRef}
        className={
          isDesktop
            ? 'fixed top-0 left-0 z-[2] w-full will-change-transform'
            : 'relative z-[2] w-full'
        }
      >
        <main aria-label="Endless Photography Archives">
          <section className="relative w-full overflow-x-clip">
            <div
              className="relative grid"
              style={
                isDesktop
                  ? {
                      gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
                      ['--offset-gap' as string]: '15vh',
                      ['--row-gap' as string]: '18vh',
                      columnGap: '6.5vw',
                      rowGap: 'var(--row-gap)',
                      width: '108%',
                      left: '-4%',
                      marginTop: 'calc(var(--offset-gap) * -1)',
                      paddingBottom: '24vh',
                    }
                  : {
                      gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                      ['--offset-gap' as string]: '8vh',
                      ['--row-gap' as string]: '10vh',
                      columnGap: '18px',
                      rowGap: 'var(--row-gap)',
                      width: '100%',
                      left: '0',
                      marginTop: 'calc(var(--offset-gap) * -1)',
                      paddingLeft: '14px',
                      paddingRight: '14px',
                      paddingBottom: '18vh',
                    }
              }
            >
              {cells.map((cell, globalIdx) => {
                const colIdx = globalIdx % columnCount
                const isStaggeredColumn = isDesktop
                  ? colIdx === 1 || colIdx === 3
                  : colIdx === 1

                const photo = cell.photo
                const focusHref = `/archives/focus?rel=${photo.index}`

                return (
                  <div
                    key={cell.key}
                    className="relative flex items-center justify-center"
                    style={{
                      height: isDesktop ? '25vh' : '22vh',
                      transform: isStaggeredColumn
                        ? 'translateY(calc(50% + var(--row-gap) / 2))'
                        : undefined,
                    }}
                  >
                    <motion.a
                      href={focusHref}
                      aria-label={`${photo.title} — ${photo.category} (${photo.location})`}
                      initial={
                        shouldReduceMotion || cell.cycle > 0
                          ? { opacity: 1, scale: 1 }
                          : { opacity: 0, scale: 0.94 }
                      }
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{
                        duration: shouldReduceMotion || cell.cycle > 0 ? 0.01 : 0.6,
                        delay:
                          shouldReduceMotion || cell.cycle > 0
                            ? 0
                            : (colIdx * 0.04 + Math.floor(cell.slotInCycle / columnCount) * 0.05),
                        ease: EASE_REVEAL,
                      }}
                      onClick={(event) => {
                        event.preventDefault()
                        resetCursor()
                        navigate(focusHref)
                      }}
                      onMouseEnter={() => setCursor({ hover: true })}
                      onMouseLeave={resetCursor}
                      className="group flex h-[96%] w-[92%] cursor-pointer items-center justify-center focus:outline-none"
                    >
                      <img
                        src={photo.gridSrc}
                        alt={photo.alt}
                        width={photo.width}
                        height={photo.height}
                        loading={cell.cycle === 0 ? 'eager' : 'lazy'}
                        decoding="async"
                        className="block h-auto max-h-full w-auto max-w-full object-contain select-none transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                      />
                    </motion.a>
                  </div>
                )
              })}
            </div>
          </section>
        </main>
      </div>

      {/* Subtle Bottom Cue */}
      <div className="pointer-events-none fixed right-5 bottom-4 z-30 hidden text-[10px] font-medium uppercase tracking-[0.18em] text-[#0C0C0C]/55 sm:block">
        Endless Archive — Scroll · Click Frame
      </div>
    </div>
  )
}
