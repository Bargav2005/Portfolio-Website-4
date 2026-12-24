import { useEffect, useMemo, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react'
import { useCursor } from '../components/cursorContext'
import { getTimelineLength, tokenizeText } from '../components/scrollIlluminate'
import { ScrollIlluminateText } from '../components/ScrollIlluminateText'
import { ABOUT_CONTENT, type AboutContent } from '../data/aboutData'

interface AboutPageProps {
  content?: AboutContent
}

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

function WordReveal({
  text,
  className = '',
  delayOffset = 0,
}: {
  text: string
  className?: string
  delayOffset?: number
}) {
  const shouldReduceMotion = useReducedMotion()
  const words = text.split(' ')

  if (shouldReduceMotion) {
    return <span className={className}>{text}</span>
  }

  return (
    <motion.span className={className} initial="hidden" animate="visible">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="inline">
        {words.map((word, idx) => (
          <span key={`${word}-${idx}`}>
            <span className="inline-block overflow-hidden align-top">
              <motion.span
                className="inline-block will-change-transform"
                variants={{
                  hidden: { y: '105%' },
                  visible: {
                    y: '0%',
                    transition: {
                      duration: 0.65,
                      delay: delayOffset + Math.min(idx * 0.012, 0.35),
                      ease: EDITORIAL_EASE,
                    },
                  },
                }}
              >
                {word}
              </motion.span>
            </span>
            {idx < words.length - 1 ? ' ' : ''}
          </span>
        ))}
      </span>
    </motion.span>
  )
}

export function AboutPage({ content = ABOUT_CONTENT }: AboutPageProps) {
  const navigate = useNavigate()
  const shouldReduceMotion = useReducedMotion()
  const { setCursor, resetCursor } = useCursor()
  const storyRef = useRef<HTMLDivElement>(null)

  const { scrollYProgress } = useScroll({
    target: storyRef,
    offset: ['start 85%', 'end 74%'],
  })

  const smoothStoryProgress = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 26,
    mass: 0.65,
  })

  const { paragraphStarts, quoteStart, totalStoryTimeline } = useMemo(() => {
    let cursor = 0
    const starts: number[] = []
    for (const p of content.paragraphs) {
      starts.push(cursor)
      cursor = tokenizeText(p, cursor).nextIndex
    }
    const qStart = cursor
    cursor = tokenizeText(content.quote, cursor).nextIndex
    return {
      paragraphStarts: starts,
      quoteStart: qStart,
      totalStoryTimeline: getTimelineLength(cursor),
    }
  }, [content.paragraphs, content.quote])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [])

  return (
    <div className="relative min-h-screen bg-[#f5f4f1] text-[#11110f]">
      {/* Top Header Strip */}
      <header className="pointer-events-none fixed top-0 right-0 left-0 z-40 px-[4vw] pt-4 sm:px-[2.5vw] sm:pt-4">
        <div className="grid grid-cols-3 items-start">
          {/* Spacer under top-left FloatingMenu pill */}
          <div />

          {/* Center Brand Mark */}
          <div className="flex justify-center pt-1">
            <Link
              to="/"
              onMouseEnter={() => setCursor({ hover: true })}
              onMouseLeave={resetCursor}
              className="pointer-events-auto inline-flex flex-col items-center text-center"
            >
              <span className="font-['Newsreader',Georgia,serif] text-lg font-medium tracking-[0.08em] text-[#11110f] sm:text-2xl">
                {content.brandMark}
              </span>
              <span className="text-[9px] font-medium uppercase tracking-[0.26em] text-[#11110f]/55">
                INDIA
              </span>
            </Link>
          </div>

          {/* Right Stacked Contact & Social Links */}
          <nav aria-label="Social and quick links" className="flex justify-end">
            <ul className="pointer-events-auto space-y-0.5 text-right">
              {content.socialLinks.map((item) => (
                <li key={item.label}>
                  {item.href.startsWith('/') ? (
                    <button
                      type="button"
                      onClick={() => navigate(item.href)}
                      onMouseEnter={() => setCursor({ hover: true })}
                      onMouseLeave={resetCursor}
                      className="cursor-pointer text-[11px] font-medium uppercase tracking-[0.04em] text-[#11110f] transition-all duration-150 hover:font-extrabold sm:text-[13px]"
                    >
                      {item.label}
                    </button>
                  ) : (
                    <a
                      href={item.href}
                      target={item.href.startsWith('http') ? '_blank' : undefined}
                      rel={item.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                      onMouseEnter={() => setCursor({ hover: true })}
                      onMouseLeave={resetCursor}
                      className="text-[11px] font-medium uppercase tracking-[0.04em] text-[#11110f] transition-all duration-150 hover:font-extrabold sm:text-[13px]"
                    >
                      {item.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      {/* Main 2-Column Editorial Layout */}
      <main className="mx-auto w-[92%] max-w-[1480px] pt-24 pb-28 sm:pt-28 sm:pb-24">
        {/* Tilted Stamp positioned cleanly below the menu pill inside the scrolling flow */}
        <motion.p
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, rotate: -20 }}
          animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, rotate: -14 }}
          transition={{ duration: 0.7, ease: EDITORIAL_EASE }}
          className="mb-5 w-28 origin-top-left text-[10px] font-medium uppercase leading-[1.08] tracking-[0.04em] text-[#11110f]/75 sm:text-[11px]"
        >
          {content.stampText}
        </motion.p>

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-14">
          {/* Left Scrolling Story Column */}
          <div className="flex max-w-[48ch] flex-col gap-12 pb-[10vh] lg:pb-[24vh]">
            {/* Top Viewport-Sized Intro Block */}
            <div className="flex min-h-[58svh] flex-col justify-between gap-10 lg:min-h-[66svh]">
              <h1 className="font-['Newsreader',Georgia,serif] text-[clamp(1.8rem,2.35vw,2.5rem)] font-normal leading-[1.06] tracking-[-0.02em] text-[#11110f]">
                <WordReveal text={content.headline} delayOffset={0.08} />
              </h1>

              {/* Small Secondary Portrait + Mission Statement */}
              <div className="grid grid-cols-[7.5rem_1fr] items-end gap-4 sm:grid-cols-[8.5rem_1fr]">
                <motion.div
                  initial={
                    shouldReduceMotion
                      ? { opacity: 0 }
                      : { clipPath: 'inset(100% 0% 0% 0%)' }
                  }
                  animate={
                    shouldReduceMotion
                      ? { opacity: 1 }
                      : { clipPath: 'inset(0% 0% 0% 0%)' }
                  }
                  transition={{ duration: 0.9, delay: 0.2, ease: EDITORIAL_EASE }}
                  className="aspect-[4/5] w-full overflow-hidden bg-neutral-200"
                >
                  <img
                    src={content.smallPortrait.src}
                    alt={content.smallPortrait.alt}
                    className="h-full w-full object-cover grayscale contrast-[1.1]"
                  />
                </motion.div>

                <p className="text-sm font-normal leading-[1.35] tracking-[-0.01em] text-[#11110f] sm:text-[15px]">
                  <WordReveal text={content.mission} delayOffset={0.28} />
                </p>
              </div>
            </div>

            {/* Scroll-Illuminated Story Paragraphs & Pull Quote */}
            <div ref={storyRef} className="space-y-12">
              <div className="space-y-6 text-sm font-normal leading-[1.48] tracking-[-0.01em] text-[#11110f] sm:text-[15.5px]">
                {content.paragraphs.map((paragraph, index) => (
                  <p key={index}>
                    <ScrollIlluminateText
                      text={paragraph}
                      progress={smoothStoryProgress}
                      startIndex={paragraphStarts[index] ?? 0}
                      totalTimeline={totalStoryTimeline}
                    />
                  </p>
                ))}
              </div>

              <blockquote className="space-y-3 pt-2">
                <p className="font-['Newsreader',Georgia,serif] text-[clamp(1.65rem,2.15vw,2.25rem)] font-normal leading-[1.08] tracking-[-0.02em] text-[#11110f]">
                  <ScrollIlluminateText
                    text={content.quote}
                    progress={smoothStoryProgress}
                    startIndex={quoteStart}
                    totalTimeline={totalStoryTimeline}
                  />
                </p>
                <footer className="font-['Newsreader',Georgia,serif] text-[clamp(1.35rem,1.7vw,1.75rem)] font-normal leading-none tracking-[-0.02em] text-[#11110f]/30">
                  {content.quoteAuthor}
                </footer>
              </blockquote>
            </div>
          </div>

          {/* Right Sticky Portrait Column */}
          <div className="order-first lg:order-none">
            <motion.div
              initial={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { clipPath: 'inset(100% 0% 0% 0%)' }
              }
              animate={
                shouldReduceMotion
                  ? { opacity: 1 }
                  : { clipPath: 'inset(0% 0% 0% 0%)' }
              }
              transition={{ duration: 1.05, delay: 0.15, ease: EDITORIAL_EASE }}
              className="aspect-[2/3] w-full overflow-hidden bg-neutral-200 lg:sticky lg:top-28 lg:max-h-[76svh]"
            >
              <img
                src={content.mainPortrait.src}
                alt={content.mainPortrait.alt}
                className="h-full w-full object-cover grayscale contrast-[1.12]"
              />
            </motion.div>
          </div>
        </div>
      </main>

      {/* Bottom Fixed Editorial Bar */}
      <footer className="pointer-events-none fixed right-0 bottom-0 left-0 z-30 bg-gradient-to-t from-[#f5f4f1] via-[#f5f4f1]/85 to-transparent px-[4vw] pt-8 pb-3 sm:px-[2.5vw]">
        <div className="flex items-end justify-between text-xs text-[#11110f] sm:text-[13px]">
          <span>© All rights reserved. 2026</span>
          <span>{content.locationFooter}</span>
        </div>
      </footer>
    </div>
  )
}
