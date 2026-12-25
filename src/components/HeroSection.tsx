import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react'
import { HERO_CONTENT, type HeroContent, type HeroPanelPhoto } from '../data/heroData'
import { useCursor } from './cursorContext'

interface HeroSectionProps {
  content?: HeroContent
  revealReady: boolean
  onReplayIntro?: () => void
}

// Phase breakpoints across normalized scrollYProgress (0..1):
// 0.00 = initial collage | 0.14 = drift | 0.34 = zoom | 0.50 = unfold | 1.00 = horizontal pan
const PHASE_TIMES: [number, number, number, number, number] = [0, 0.14, 0.34, 0.5, 1]
const PANEL_ENTER_EASE: [number, number, number, number] = [0.44, 0, 0.56, 1]
const UI_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]
const TICK_THRESHOLDS = [0, 0.14, 0.34, 0.5, 0.72, 0.92]

function ScrollTickBar({
  index,
  progress,
}: {
  index: number
  progress: MotionValue<number>
}) {
  const start = TICK_THRESHOLDS[index] ?? 0
  const end = TICK_THRESHOLDS[index + 1] ?? 1
  const mid = (start + end) / 2

  const width = useTransform(progress, [Math.max(0, start - 0.04), start, end], [8, 16, 10])
  const opacity = useTransform(
    progress,
    [Math.max(0, start - 0.06), start, mid, Math.min(1, end + 0.08)],
    [0.28, 0.95, 0.95, 0.42],
  )

  return (
    <motion.span
      aria-hidden="true"
      style={{ width, opacity }}
      className="block h-[1.5px] rounded-full bg-[#f4efe6]"
    />
  )
}

function PanelItem({
  photo,
  index,
  panelW,
  viewport,
  isMobile,
  progress,
  revealReady,
  isPanPhase,
  onSelectPhoto,
  onHoverPhoto,
  onLeavePhoto,
}: {
  photo: HeroPanelPhoto
  index: number
  panelW: number
  viewport: { width: number; height: number }
  isMobile: boolean
  progress: MotionValue<number>
  revealReady: boolean
  isPanPhase: boolean
  onSelectPhoto: (archiveIndex: number) => void
  onHoverPhoto: () => void
  onLeavePhoto: () => void
}) {
  const isCenter = photo.role === 'center'
  const placement = photo.placement

  const keyframes = useMemo(() => {
    if (isCenter || !placement) {
      return {
        x: [0, 0, 0, 0, 0],
        y: [0, 0, 0, 0, 0],
        scale: isMobile ? [0.62, 0.62, 0.86, 1, 1] : [0.42, 0.42, 0.72, 1, 1],
        rotate: [0, 0, 0, 0, 0],
      }
    }

    const xScale = isMobile ? 0.68 : 1
    const yScale = isMobile ? 0.82 : 1
    const naturalOffset = index * panelW

    const x0 = (placement.dxVw * xScale * viewport.width) / 100 - naturalOffset
    const xDrift = (placement.driftDxVw * xScale * viewport.width) / 100 - naturalOffset
    const xZoom = (placement.zoomDxVw * xScale * viewport.width) / 100 - naturalOffset

    const y0 = (placement.dyVh * yScale * viewport.height) / 100
    const yDrift = (placement.driftDyVh * yScale * viewport.height) / 100
    const yZoom = (placement.zoomDyVh * yScale * viewport.height) / 100

    const s0 = isMobile ? placement.scale * 1.45 : placement.scale
    const sZoom = isMobile ? placement.zoomScale * 1.35 : placement.zoomScale

    return {
      x: [x0, xDrift, xZoom, 0, 0],
      y: [y0, yDrift, yZoom, 0, 0],
      scale: [s0, s0, sZoom, 1, 1],
      rotate: [placement.rotate, placement.rotate, placement.rotate, 0, 0],
    }
  }, [index, isCenter, isMobile, panelW, placement, viewport.height, viewport.width])

  const x = useTransform(progress, PHASE_TIMES, keyframes.x)
  const y = useTransform(progress, PHASE_TIMES, keyframes.y)
  const scale = useTransform(progress, PHASE_TIMES, keyframes.scale)
  const rotate = useTransform(progress, PHASE_TIMES, keyframes.rotate)

  return (
    <motion.div
      style={{
        width: `${panelW}px`,
        x,
        y,
        scale,
        rotate,
        zIndex: isCenter ? 2 : 1,
      }}
      className="relative h-full flex-none select-none overflow-hidden will-change-transform"
    >
      <motion.div
        className={`relative h-full w-full ${isPanPhase ? 'pointer-events-auto cursor-pointer' : 'pointer-events-none'}`}
        onClick={() => {
          if (isPanPhase) onSelectPhoto(photo.archiveIndex)
        }}
        onMouseEnter={() => {
          if (isPanPhase) onHoverPhoto()
        }}
        onMouseLeave={() => {
          if (isPanPhase) onLeavePhoto()
        }}
        style={{ transformPerspective: 1200 }}
        initial={
          isCenter
            ? { opacity: 0, scale: 0.96 }
            : { opacity: 0, rotateX: 38, scale: 0.96, y: 28 }
        }
        animate={
          revealReady
            ? { opacity: 1, rotateX: 0, scale: 1, y: 0 }
            : isCenter
              ? { opacity: 0, scale: 0.96 }
              : { opacity: 0, rotateX: 38, scale: 0.96, y: 28 }
        }
        transition={
          isCenter
            ? { duration: 0.85, delay: 0.08, ease: UI_EASE }
            : {
                duration: 0.55,
                delay: 0.12 + (placement?.enterDelay ?? 0.05),
                ease: PANEL_ENTER_EASE,
              }
        }
      >
        <img
          src={photo.src}
          alt={photo.alt}
          loading={index < 4 ? 'eager' : 'lazy'}
          decoding="async"
          draggable={false}
          className="block h-full w-full object-cover object-center brightness-[0.88]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(10,10,10,0.34)_0%,rgba(10,10,10,0.12)_60%,rgba(10,10,10,0.28)_100%)]"
        />
      </motion.div>
    </motion.div>
  )
}

export function HeroSection({
  content = HERO_CONTENT,
  revealReady,
  onReplayIntro,
}: HeroSectionProps) {
  const heroRef = useRef<HTMLElement>(null)
  const shouldReduceMotion = useReducedMotion()
  const { setCursor, resetCursor } = useCursor()
  const navigate = useNavigate()

  const [viewport, setViewport] = useState(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1440,
    height: typeof window !== 'undefined' ? window.innerHeight : 900,
  }))
  const [isScrolled, setIsScrolled] = useState(false)
  const [isPanPhase, setIsPanPhase] = useState(false)
  const [activeFrameIndex, setActiveFrameIndex] = useState(0)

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

  // Preload hero collage photos so scroll transitions never flash blank frames
  useEffect(() => {
    content.photos.forEach((photo) => {
      const img = new Image()
      img.src = photo.src
    })
  }, [content.photos])

  useEffect(() => {
    if (!onReplayIntro) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return
      const target = event.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return
      }
      if (event.key.toLowerCase() === 'r') {
        onReplayIntro()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onReplayIntro])

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end end'],
  })

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
    mass: 0.3,
  })

  const isMobile = viewport.width < 810
  const panelW = isMobile
    ? Math.round(viewport.width * 0.88)
    : Math.min(1200, Math.round(viewport.width * 0.8333))
  const totalPanDistance = Math.max(0, (content.photos.length - 1) * panelW)

  const trackX = useTransform(
    smoothProgress,
    PHASE_TIMES,
    [0, 0, 0, 0, -totalPanDistance],
  )

  const stickyTextScale = useTransform(
    smoothProgress,
    [0, 0.5, 1],
    [1, 1, isMobile ? 1.08 : 1.32],
  )

  const chromeOpacity = useTransform(smoothProgress, [0, 0.075], [1, 0])
  const panMetaOpacity = useTransform(smoothProgress, [0.46, 0.54, 0.96, 1], [0, 1, 1, 0])

  useMotionValueEvent(smoothProgress, 'change', (latest) => {
    const scrolled = latest >= 0.05
    setIsScrolled((prev) => (prev === scrolled ? prev : scrolled))

    const inPan = latest >= 0.48
    setIsPanPhase((prev) => (prev === inPan ? prev : inPan))

    if (latest < 0.5) {
      setActiveFrameIndex((prev) => (prev === 0 ? prev : 0))
      return
    }
    const panFraction = Math.min(1, Math.max(0, (latest - 0.5) / 0.5))
    const nextIdx = Math.min(
      content.photos.length - 1,
      Math.round(panFraction * (content.photos.length - 1)),
    )
    setActiveFrameIndex((prev) => (prev === nextIdx ? prev : nextIdx))
  })

  const handleNavClick = (href: string) => {
    resetCursor()
    if (href.startsWith('#')) {
      document.getElementById(href.slice(1))?.scrollIntoView({
        behavior: shouldReduceMotion ? 'auto' : 'smooth',
      })
      return
    }
    if (href.startsWith('/')) {
      navigate(href)
      return
    }
    window.location.href = href
  }

  const handleSelectPhoto = (archiveIndex: number) => {
    resetCursor()
    navigate(`/archives?rel=${archiveIndex}`)
  }

  if (shouldReduceMotion) {
    const centerPhoto = content.photos[0]
    return (
      <section
        ref={heroRef}
        id="hero"
        aria-label="Portfolio Hero"
        className="relative w-full bg-[#0a0a0a] text-[#f4efe6]"
      >
        <div className="relative flex min-h-dvh w-full flex-col justify-between px-[7vw] py-6">
          <header className="flex items-center justify-between">
            <a href="#hero" className="mediumText text-[#f4efe6]">
              {content.brandLabel}
            </a>
            <nav aria-label="Primary" className="smallText hidden gap-3 sm:flex">
              {content.navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={(e) => {
                    if (link.href.startsWith('/') || link.href.startsWith('#')) {
                      e.preventDefault()
                      handleNavClick(link.href)
                    }
                  }}
                  className="nav-btn"
                >
                  {link.label}
                </a>
              ))}
            </nav>
            <a href={content.ctaHref} className="main-btn smallText">
              <span className="main-btn__icon" aria-hidden="true" />
              <span className="main-btn__label">{content.ctaLabel}</span>
            </a>
          </header>

          <div className="relative my-8 flex items-center justify-center">
            {centerPhoto && (
              <div className="relative h-[58vh] w-full max-w-4xl overflow-hidden">
                <img
                  src={centerPhoto.src}
                  alt={centerPhoto.alt}
                  className="h-full w-full object-cover brightness-75"
                />
              </div>
            )}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
              <p className="mb-3 text-[13px] font-semibold uppercase tracking-[0.14em] text-[#f4c518]">
                {content.eyebrow}
              </p>
              <h1 className="font-['Instrument_Serif',Georgia,serif] text-[clamp(2.75rem,6.6vw,6rem)] font-normal leading-[1.02] tracking-[-0.01em] text-white">
                {content.headlineLines[0]}
                <br />
                {content.headlineLines[1]}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-4 text-xs text-[#f4efe6]/80">
            <p className="max-w-md">{content.bio}</p>
            <span>
              {content.location} | {content.scrollPrompt}
            </span>
          </div>
        </div>

        {/* Accessible horizontal strip fallback for reduced motion */}
        <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-[7vw] pb-12">
          {content.photos.map((photo) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => handleSelectPhoto(photo.archiveIndex)}
              className="h-[60vh] w-[80vw] max-w-[900px] shrink-0 snap-center overflow-hidden bg-[#141210]"
            >
              <img
                src={photo.src}
                alt={photo.alt}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      </section>
    )
  }

  const activePhoto = content.photos[activeFrameIndex] ?? content.photos[0]

  return (
    <section
      ref={heroRef}
      id="hero"
      aria-label="Portfolio Hero"
      className="relative flex w-full flex-col items-center bg-[#0a0a0a] text-[#f4efe6] [overflow-x:clip]"
    >
      {/* Sticky Full-Viewport Stage */}
      <div className="sticky top-0 h-dvh w-full overflow-hidden bg-[#0a0a0a]">
        {/* Initial Top Navigation Overlay (fades out cleanly once scroll begins) */}
        <motion.header
          style={{ opacity: chromeOpacity }}
          className={`layout-grid absolute top-0 right-0 left-0 z-30 mt-[4vw] sm:mt-[2vw] ${
            isScrolled ? 'pointer-events-none' : 'pointer-events-auto'
          }`}
        >
          <div className="mediumText col-span-3 flex items-center justify-start">
            <a
              href="#hero"
              className="nav-btn cursor-pointer text-[#f4efe6]"
              onMouseEnter={() => setCursor({ hover: true })}
              onMouseLeave={resetCursor}
            >
              {content.brandLabel}
            </a>
          </div>

          <nav
            aria-label="Primary"
            className="smallText col-span-6 hidden items-center justify-center sm:flex"
          >
            <span className="nav-group flex gap-[0.45vw] text-[#f4efe6]">
              {content.navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="nav-btn cursor-pointer"
                  onMouseEnter={() => setCursor({ hover: true })}
                  onMouseLeave={resetCursor}
                  onClick={(event) => {
                    if (link.href.startsWith('/') || link.href.startsWith('#')) {
                      event.preventDefault()
                      handleNavClick(link.href)
                    }
                  }}
                >
                  {link.label}
                </a>
              ))}
            </span>
          </nav>

          <div className="relative col-span-3 flex items-center justify-end">
            <div className="drop-shadow-yellow rounded-[1vw] sm:rounded-[0.25vw]">
              <a
                href={content.ctaHref}
                className="main-btn smallText"
                onMouseEnter={() =>
                  setCursor({ text: 'Book shoot', bg: '#f4efe6', fg: '#11110f' })
                }
                onMouseLeave={resetCursor}
              >
                <span className="main-btn__icon" aria-hidden="true" />
                <span className="main-btn__label">
                  <span className="main-btn__clip">
                    <span className="main-btn__from">{content.ctaLabel}</span>
                    <span className="main-btn__to" aria-hidden="true">
                      {content.ctaLabel}
                    </span>
                  </span>
                </span>
              </a>
            </div>

            {onReplayIntro && (
              <button
                type="button"
                onClick={onReplayIntro}
                onMouseEnter={() => setCursor({ hover: true })}
                onMouseLeave={resetCursor}
                className="absolute bottom-[-1.8vw] hidden cursor-pointer text-[1vw] font-normal text-[#f4efe6]/35 transition-colors duration-300 hover:text-[#f4efe6]/80 sm:block"
              >
                {content.helperLabel}
              </button>
            )}
          </div>
        </motion.header>

        {/* Left-Edge Scroll Phase Tick Indicator */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3 z-20 hidden -translate-y-1/2 flex-col gap-2.5 sm:flex"
        >
          {TICK_THRESHOLDS.map((_, idx) => (
            <ScrollTickBar key={idx} index={idx} progress={smoothProgress} />
          ))}
        </div>

        {/* Horizontal Unfolding Panel Track */}
        <motion.div
          style={{
            width: `${panelW}px`,
            left: `${(viewport.width - panelW) / 2}px`,
            x: trackX,
          }}
          className="pointer-events-none absolute top-0 flex h-full flex-row items-center justify-start gap-0 overflow-visible will-change-transform"
        >
          {content.photos.map((photo, idx) => (
            <PanelItem
              key={photo.id}
              photo={photo}
              index={idx}
              panelW={panelW}
              viewport={viewport}
              isMobile={isMobile}
              progress={smoothProgress}
              revealReady={revealReady}
              isPanPhase={isPanPhase}
              onSelectPhoto={handleSelectPhoto}
              onHoverPhoto={() =>
                setCursor({ text: 'View frame', bg: '#ffd83d', fg: '#11110f' })
              }
              onLeavePhoto={resetCursor}
            />
          ))}
        </motion.div>

        {/* Centered Sticky Editorial Headline Overlay */}
        <div className="pointer-events-none absolute top-1/2 left-1/2 z-20 flex w-full max-w-[340px] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center sm:max-w-[720px] lg:max-w-[1000px]">
          <motion.div
            style={{ scale: stickyTextScale }}
            className="flex w-full flex-col items-center justify-center gap-3 px-5 text-center will-change-transform sm:gap-4 sm:px-6 lg:px-10"
          >
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={revealReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
              transition={{ type: 'spring', bounce: 0.2, duration: 0.55, delay: 0.14 }}
              className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#f4c518] drop-shadow-[0_2px_12px_rgba(0,0,0,0.65)] sm:text-[13px]"
            >
              {content.eyebrow}
            </motion.p>

            <h1 className="font-['Instrument_Serif',Georgia,serif] text-[clamp(2.75rem,6.6vw,6rem)] font-normal leading-[1.02] tracking-[-0.01em] text-white drop-shadow-[0_6px_28px_rgba(0,0,0,0.55)]">
              {content.headlineLines.map((line, lineIdx) => (
                <span key={line} className="block">
                  {line.split(' ').map((word, wordIdx) => (
                    <motion.span
                      key={`${lineIdx}-${wordIdx}`}
                      initial={{ opacity: 0, y: 16 }}
                      animate={
                        revealReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }
                      }
                      transition={{
                        type: 'spring',
                        bounce: 0.2,
                        duration: 0.55,
                        delay: 0.18 + (lineIdx * 2 + wordIdx) * 0.06,
                      }}
                      className="inline-block"
                    >
                      {word}
                      {wordIdx < line.split(' ').length - 1 ? '\u00A0' : ''}
                    </motion.span>
                  ))}
                </span>
              ))}
            </h1>
          </motion.div>
        </div>

        {/* Initial Bottom Bio & Location Strip */}
        <motion.div
          style={{ opacity: chromeOpacity }}
          className="layout-grid pointer-events-none absolute right-0 bottom-0 left-0 z-20 mb-[4vw] w-full text-[#f4efe6]/85 sm:mb-[2vw]"
        >
          <div className="extraSmallTextBold col-span-4 mb-[4vw] sm:col-span-3 sm:mb-0">
            <p>{content.bio}</p>
          </div>

          <div className="extraSmallTextBold col-span-6 flex items-end space-x-2 whitespace-nowrap sm:col-span-4 sm:col-start-9 md:justify-end">
            <span>{content.location}</span>
            <span className="flex w-[3vw] items-center justify-center">|</span>
            <span>{content.scrollPrompt}</span>
          </div>
        </motion.div>

        {/* Active Horizontal Frame Caption & Counter during Pan Phase */}
        <motion.div
          style={{ opacity: panMetaOpacity }}
          className="pointer-events-none absolute right-[7vw] bottom-6 left-[7vw] z-20 flex items-baseline justify-between text-xs uppercase tracking-[0.14em] text-[#f4efe6]/85 drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]"
        >
          <span>
            {activePhoto?.title} — {activePhoto?.location}
          </span>
          <span className="tabular-nums">
            {String(activeFrameIndex + 1).padStart(2, '0')} /{' '}
            {String(content.photos.length).padStart(2, '0')}
          </span>
        </motion.div>
      </div>

      {/* Scroll-Phase Marker Spacers matching the 4-stage choreography */}
      <div
        id="markerDrift"
        aria-hidden="true"
        className="h-[75vh] w-full shrink-0 sm:h-[100vh]"
      />
      <div
        id="markerZoom"
        aria-hidden="true"
        className="h-[100vh] w-full shrink-0 sm:h-[140vh]"
      />
      <div
        id="phaseUnfold"
        aria-hidden="true"
        className="h-[85vh] w-full shrink-0 sm:h-[115vh]"
      />
      <div
        id="phasePan"
        aria-hidden="true"
        className="h-[280vh] w-full shrink-0 sm:h-[420vh]"
      />
    </section>
  )
}
