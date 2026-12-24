import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'motion/react'
import { HERO_CONTENT, type HeroContent, type HeroPhoto } from '../data/heroData'
import { useCursor } from './cursorContext'

interface HeroSectionProps {
  content?: HeroContent
  revealReady: boolean
  onReplayIntro?: () => void
}

const CLIP_REVEAL_EASE: [number, number, number, number] = [0.215, 0.61, 0.355, 1]
const EXPO_OUT_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1]

interface CardMotionSpec {
  wrapperClass: string
  cardClass: string
  shadowStyle: CSSProperties
  flyIn: {
    startY: string
    startRotateZ: number
    settleRotateZ: number
    delay: number
    bounce: number
    duration: number
  }
  float: {
    y: number
    rotate: number
    duration: number
    delay: number
  }
  scroll: {
    yEnd: string
    xEnd?: string
    rotateXEnd: number
    rotateYEnd?: number
    rotateEnd: number
    scaleEnd: number
  }
}

const CARD_SPECS: Record<HeroPhoto['role'], CardMotionSpec> = {
  center: {
    wrapperClass: '',
    cardClass:
      'drop-shadow-soft h-[39vw] w-[58vw] overflow-hidden rounded-[1vw] bg-[#ffd83d] sm:h-[25vw] sm:w-[38vw] sm:rounded-[0.5vw]',
    shadowStyle: {
      '--ds-y': '4vw',
      '--ds-blur': '3vw',
      '--ds-opacity': '0.2',
    } as CSSProperties,
    flyIn: {
      startY: '75vh',
      startRotateZ: 4,
      settleRotateZ: 0,
      delay: 0.52,
      bounce: 0.28,
      duration: 1.65,
    },
    float: { y: 14, rotate: 1.6, duration: 4.4, delay: 1.1 },
    scroll: { yEnd: '-18vw', rotateXEnd: -45, rotateEnd: 1.5, scaleEnd: 1.04 },
  },
  left: {
    wrapperClass:
      'absolute top-1/2 -left-[18%] h-[14vw] w-[22vw] -translate-x-1/3 -translate-y-1/2 [transform-style:preserve-3d] sm:-left-1/3 sm:h-[9vw] sm:w-[14vw]',
    cardClass:
      'drop-shadow-soft h-full w-full overflow-hidden rounded-[0.5vw] bg-neutral-200 sm:rounded-[0.2vw]',
    shadowStyle: {
      '--ds-y': '2vw',
      '--ds-blur': '1.75vw',
      '--ds-opacity': '0.2',
    } as CSSProperties,
    flyIn: {
      startY: '78vh',
      startRotateZ: -16,
      settleRotateZ: -8,
      delay: 0.58,
      bounce: 0.3,
      duration: 1.7,
    },
    float: { y: 20, rotate: -1.4, duration: 5.8, delay: 1.3 },
    scroll: {
      yEnd: '-28vw',
      xEnd: '-8vw',
      rotateXEnd: -45,
      rotateYEnd: 95,
      rotateEnd: -2,
      scaleEnd: 0.92,
    },
  },
  right: {
    wrapperClass:
      'absolute top-4/5 right-[-14%] h-[15vw] w-[23vw] translate-x-[25%] -translate-y-4/5 [transform-style:preserve-3d] sm:right-[-25%] sm:h-[10vw] sm:w-[15vw]',
    cardClass:
      'drop-shadow-soft h-full w-full overflow-hidden rounded-[0.5vw] bg-neutral-200 sm:rounded-[0.2vw]',
    shadowStyle: {
      '--ds-y': '2vw',
      '--ds-blur': '1.75vw',
      '--ds-opacity': '0.2',
    } as CSSProperties,
    flyIn: {
      startY: '75vh',
      startRotateZ: 16,
      settleRotateZ: 7,
      delay: 0.64,
      bounce: 0.3,
      duration: 1.7,
    },
    float: { y: 16, rotate: 1.2, duration: 5.1, delay: 1.5 },
    scroll: {
      yEnd: '-22vw',
      xEnd: '10vw',
      rotateXEnd: -35,
      rotateYEnd: -65,
      rotateEnd: 2,
      scaleEnd: 0.94,
    },
  },
}

function ClipReveal({
  children,
  delay = 0,
  ready,
  className = '',
}: {
  children: ReactNode
  delay?: number
  ready: boolean
  className?: string
}) {
  const shouldReduceMotion = useReducedMotion()

  return (
    <div
      className={className}
      style={{
        overflow: 'clip',
        margin: '-0.05em -0.08em',
        padding: '0.05em 0.08em',
      }}
    >
      <motion.div
        initial={shouldReduceMotion ? { opacity: 0 } : { y: '110%' }}
        animate={
          ready
            ? shouldReduceMotion
              ? { opacity: 1 }
              : { y: '0%' }
            : shouldReduceMotion
              ? { opacity: 0 }
              : { y: '110%' }
        }
        transition={{
          duration: shouldReduceMotion ? 0.25 : 0.85,
          delay: shouldReduceMotion ? 0 : delay,
          ease: CLIP_REVEAL_EASE,
        }}
      >
        {children}
      </motion.div>
    </div>
  )
}

function FloatingPhotoCard({
  photo,
  scrollYProgress,
  revealReady,
}: {
  photo: HeroPhoto
  scrollYProgress: MotionValue<number>
  revealReady: boolean
}) {
  const shouldReduceMotion = useReducedMotion()
  const spec = CARD_SPECS[photo.role]

  const scrollY = useTransform(scrollYProgress, [0, 1], ['0vw', spec.scroll.yEnd])
  const scrollX = useTransform(
    scrollYProgress,
    [0, 1],
    ['0vw', spec.scroll.xEnd ?? '0vw'],
  )
  const scrollRotateX = useTransform(scrollYProgress, [0, 1], [0, spec.scroll.rotateXEnd])
  const scrollRotateY = useTransform(
    scrollYProgress,
    [0, 1],
    [0, spec.scroll.rotateYEnd ?? 0],
  )
  const scrollRotate = useTransform(scrollYProgress, [0, 1], [0, spec.scroll.rotateEnd])
  const scrollScale = useTransform(scrollYProgress, [0, 1], [1, spec.scroll.scaleEnd])

  const cardNode = (
    <motion.div
      className="h-full w-full"
      style={
        shouldReduceMotion
          ? undefined
          : {
              y: scrollY,
              x: spec.scroll.xEnd ? scrollX : undefined,
              rotateX: scrollRotateX,
              rotateY: spec.scroll.rotateYEnd ? scrollRotateY : undefined,
              rotate: scrollRotate,
              scale: scrollScale,
              transformPerspective: 1400,
              transformStyle: 'preserve-3d',
            }
      }
    >
      <motion.div
        className="h-full w-full"
        style={{ transformPerspective: 1400, transformStyle: 'preserve-3d' }}
        initial={
          shouldReduceMotion
            ? { opacity: 0, rotate: spec.flyIn.settleRotateZ }
            : {
                y: spec.flyIn.startY,
                rotateX: 62,
                rotateZ: spec.flyIn.startRotateZ,
                scale: 0.93,
              }
        }
        animate={
          revealReady
            ? shouldReduceMotion
              ? { opacity: 1, rotate: spec.flyIn.settleRotateZ }
              : { y: 0, rotateX: 0, rotateZ: spec.flyIn.settleRotateZ, scale: 1 }
            : shouldReduceMotion
              ? { opacity: 0, rotate: spec.flyIn.settleRotateZ }
              : {
                  y: spec.flyIn.startY,
                  rotateX: 62,
                  rotateZ: spec.flyIn.startRotateZ,
                  scale: 0.93,
                }
        }
        transition={
          shouldReduceMotion
            ? { duration: 0.35 }
            : {
                type: 'spring',
                bounce: spec.flyIn.bounce,
                duration: spec.flyIn.duration,
                delay: spec.flyIn.delay,
              }
        }
      >
        <motion.div
          className="h-full w-full"
          animate={
            revealReady && !shouldReduceMotion
              ? { y: [0, spec.float.y, 0], rotate: [0, spec.float.rotate, 0] }
              : undefined
          }
          transition={{
            duration: spec.float.duration,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: spec.float.delay,
          }}
        >
          <div className={spec.cardClass} style={spec.shadowStyle}>
            <img
              src={photo.src}
              alt={photo.alt}
              loading="eager"
              className="h-full w-full object-cover"
            />
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  )

  return spec.wrapperClass ? (
    <div className={spec.wrapperClass}>{cardNode}</div>
  ) : (
    cardNode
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

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })

  const heroParallaxY = useTransform(scrollYProgress, [0, 1], ['0vh', '14vh'])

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

  const displayChars = Array.from(content.displayWord)
  const centerIndex = (displayChars.length - 1) / 2
  const navDelays = [0.8, 0.7, 0.8, 0.85]

  return (
    <motion.section
      ref={heroRef}
      id="hero"
      aria-label="Portfolio Hero"
      style={shouldReduceMotion ? undefined : { y: heroParallaxY }}
      className="relative flex h-dvh w-full items-end overflow-hidden bg-[#ffffff] text-[#11110f]"
    >
      {/* Top Navigation */}
      <header className="layout-grid pointer-events-auto absolute top-0 right-0 left-0 z-20 mt-[4vw] sm:mt-[2vw]">
        <div className="mediumText col-span-3 flex items-center justify-start">
          <a
            href="#hero"
            className="nav-btn cursor-pointer"
            onMouseEnter={() => setCursor({ hover: true })}
            onMouseLeave={resetCursor}
          >
            <ClipReveal ready={revealReady} delay={0.9}>
              {content.brandLabel}
            </ClipReveal>
          </a>
        </div>

        <nav
          aria-label="Primary"
          className="smallText col-span-6 hidden items-center justify-center sm:flex"
        >
          <span className="nav-group flex gap-[0.25vw]">
            {content.navLinks.map((link, index) => (
              <a
                key={link.label}
                href={link.href}
                className="nav-btn cursor-pointer"
                onMouseEnter={() => setCursor({ hover: true })}
                onMouseLeave={resetCursor}
                onClick={(event) => {
                  if (link.href.startsWith('/')) {
                    event.preventDefault()
                    resetCursor()
                    navigate(link.href)
                  }
                }}
              >
                <ClipReveal ready={revealReady} delay={navDelays[index] ?? 0.8}>
                  {link.label}
                </ClipReveal>
              </a>
            ))}
          </span>
        </nav>

        <div className="relative col-span-3 flex items-center justify-end">
          <div className="drop-shadow-yellow rounded-[1vw] sm:rounded-[0.25vw]">
            <div className="overflow-hidden">
              <motion.a
                href={content.ctaHref}
                className="main-btn smallText"
                onMouseEnter={() =>
                  setCursor({ text: 'Book shoot', bg: '#11110f', fg: '#ffd83d' })
                }
                onMouseLeave={resetCursor}
                initial={shouldReduceMotion ? { opacity: 0 } : { y: '100%' }}
                animate={
                  revealReady
                    ? shouldReduceMotion
                      ? { opacity: 1 }
                      : { y: '0%' }
                    : shouldReduceMotion
                      ? { opacity: 0 }
                      : { y: '100%' }
                }
                transition={{
                  duration: shouldReduceMotion ? 0.25 : 0.85,
                  delay: shouldReduceMotion ? 0 : 0.9,
                  ease: CLIP_REVEAL_EASE,
                }}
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
              </motion.a>
            </div>
          </div>

          {onReplayIntro && (
            <button
              type="button"
              onClick={onReplayIntro}
              className="absolute bottom-[-1.75vw] hidden cursor-pointer text-[1vw] font-normal text-[#11110f]/20 transition-colors duration-300 hover:text-[#11110f]/55 sm:block"
            >
              <ClipReveal ready={revealReady} delay={1.75}>
                {content.helperLabel}
              </ClipReveal>
            </button>
          )}
        </div>
      </header>

      {/* Giant Centered Display Wordmark */}
      <h1 className="pointer-events-none absolute top-[26%] left-1/2 -translate-x-1/2 -translate-y-[30%] whitespace-nowrap text-[24vw] font-medium leading-none tracking-[-0.07em] md:text-[20vw] will-change-transform [font-kerning:none]">
        <span className="sr-only">{content.displayWord}</span>
        <span
          aria-hidden="true"
          className="inline-block overflow-hidden"
          style={{
            margin: '-0.2em -0.08em',
            padding: '0.2em 0.08em',
            perspective: '1400px',
            transformStyle: 'preserve-3d',
          }}
        >
          {displayChars.map((char, idx) => {
            const centerDistance = Math.abs(idx - centerIndex)
            return (
              <motion.span
                key={`${char}-${idx}`}
                className="inline-block will-change-transform"
                style={{
                  transformOrigin: '50% 100%',
                  transformStyle: 'preserve-3d',
                }}
                initial={
                  shouldReduceMotion
                    ? { opacity: 0 }
                    : { y: '125%', rotateX: 88, scaleY: 1.4, opacity: 1 }
                }
                animate={
                  revealReady
                    ? shouldReduceMotion
                      ? { opacity: 1 }
                      : { y: '0%', rotateX: 0, scaleY: 1, opacity: 1 }
                    : shouldReduceMotion
                      ? { opacity: 0 }
                      : { y: '125%', rotateX: 88, scaleY: 1.4, opacity: 1 }
                }
                transition={{
                  duration: shouldReduceMotion ? 0.3 : 1.2,
                  delay: shouldReduceMotion ? 0 : 0.35 + centerDistance * 0.055,
                  ease: EXPO_OUT_EASE,
                }}
              >
                {char === ' ' ? '\u00A0' : char}
              </motion.span>
            )
          })}
        </span>
      </h1>

      {/* 3 Floating Perspective Photo Cards */}
      <div className="pointer-events-none absolute top-[calc(28%+10vw)] left-1/2 z-10 h-fit w-fit -translate-x-1/2 [perspective:1600px]">
        {content.photos.map((photo) => (
          <FloatingPhotoCard
            key={photo.id}
            photo={photo}
            scrollYProgress={scrollYProgress}
            revealReady={revealReady}
          />
        ))}
      </div>

      {/* Bottom Caption & Location Row */}
      <div className="layout-grid pointer-events-auto relative z-20 mb-[4vw] h-fit w-full sm:mb-[2vw]">
        <div className="extraSmallTextBold col-span-4 mb-[8vw] sm:col-span-3 sm:mb-0">
          <ClipReveal ready={revealReady} delay={1.35}>
            <p>{content.bio}</p>
          </ClipReveal>
        </div>

        <div className="extraSmallTextBold col-span-6 mb-[10vw] flex items-end space-x-2 whitespace-nowrap sm:col-span-4 sm:col-start-9 sm:mb-0 md:justify-end">
          <ClipReveal ready={revealReady} delay={1.35}>
            <span>{content.location}</span>
          </ClipReveal>
          <span className="flex w-[3vw] items-center justify-center">
            <ClipReveal ready={revealReady} delay={1.45}>
              <span>|</span>
            </ClipReveal>
          </span>
          <ClipReveal ready={revealReady} delay={1.5}>
            <span>{content.scrollPrompt}</span>
          </ClipReveal>
        </div>
      </div>
    </motion.section>
  )
}
