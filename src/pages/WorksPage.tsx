import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { motion, useAnimationFrame, useReducedMotion } from 'motion/react'
import { useCursor } from '../components/cursorContext'
import {
  PORTFOLIO_PROJECTS,
  getProjectBySlug,
  type ProjectMediaSection,
} from '../data/projectsData'

const CATHY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

function RevealSection({
  id,
  delay = 0,
  children,
  className = '',
}: {
  id: string
  delay?: number
  children: React.ReactNode
  className?: string
}) {
  const shouldReduceMotion = useReducedMotion()
  return (
    <motion.div
      id={id}
      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 48 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.85, delay, ease: CATHY_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

function CaseMediaBlock({
  section,
  index,
}: {
  section: ProjectMediaSection
  index: number
}) {
  const shouldReduceMotion = useReducedMotion()
  const { setCursor, resetCursor } = useCursor()
  const sectionId = `media-${index}`

  if (section.kind === 'image' || section.kind === 'panorama') {
    const aspectClass =
      section.kind === 'panorama' ? 'aspect-[21/10]' : 'aspect-video'

    return (
      <RevealSection
        id={sectionId}
        delay={Math.min(index * 0.04, 0.2)}
        className="relative w-full overflow-hidden bg-[#f7f7f7]"
      >
        <motion.img
          src={section.src}
          alt={section.alt}
          loading={index < 2 ? 'eager' : 'lazy'}
          decoding="async"
          onMouseEnter={() => setCursor({ hover: true })}
          onMouseLeave={resetCursor}
          initial={shouldReduceMotion ? undefined : { scale: 1.08 }}
          whileInView={shouldReduceMotion ? undefined : { scale: 1 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 1.1, ease: CATHY_EASE }}
          className={`${aspectClass} w-full object-cover transition-transform duration-700 ease-out hover:scale-[1.015]`}
        />
      </RevealSection>
    )
  }

  if (section.kind === 'double') {
    return (
      <RevealSection
        id={sectionId}
        delay={Math.min(index * 0.04, 0.2)}
        className={`my-[3vh] flex w-full gap-[0.6vw] max-md:my-2 max-md:flex-col max-md:gap-2.5 ${
          section.align === 'left' ? 'justify-start' : 'justify-end'
        }`}
      >
        <div
          onMouseEnter={() => setCursor({ hover: true })}
          onMouseLeave={resetCursor}
          className="w-full overflow-hidden bg-[#f7f7f7] md:w-[42%]"
        >
          <img
            src={section.left.src}
            alt={section.left.alt}
            loading="lazy"
            decoding="async"
            className="aspect-[11/16] w-full object-cover transition-transform duration-700 ease-out hover:scale-[1.02]"
          />
        </div>
        <div
          onMouseEnter={() => setCursor({ hover: true })}
          onMouseLeave={resetCursor}
          className="w-full overflow-hidden bg-[#f7f7f7] md:w-[42%]"
        >
          <img
            src={section.right.src}
            alt={section.right.alt}
            loading="lazy"
            decoding="async"
            className="aspect-[11/16] w-full object-cover transition-transform duration-700 ease-out hover:scale-[1.02]"
          />
        </div>
      </RevealSection>
    )
  }

  return (
    <RevealSection
      id={sectionId}
      delay={0.05}
      className={`my-[4vh] flex w-full flex-col gap-3 text-[clamp(10px,0.72vw,12px)] leading-[1.15] text-black ${
        section.align === 'left'
          ? 'items-start text-left'
          : 'items-end text-right'
      }`}
    >
      <h3 className="font-medium uppercase md:w-[16vw]">{section.title}</h3>
      <p className="font-normal opacity-60 md:w-[16vw]">{section.content}</p>
    </RevealSection>
  )
}

export function WorksPage() {
  const { slug } = useParams<{ slug?: string }>()
  const navigate = useNavigate()
  const shouldReduceMotion = useReducedMotion()
  const { setCursor, resetCursor } = useCursor()

  const project = useMemo(() => getProjectBySlug(slug), [slug])
  const currentIdx = useMemo(
    () => Math.max(0, PORTFOLIO_PROJECTS.findIndex((p) => p.slug === project.slug)),
    [project.slug],
  )
  const nextProject =
    PORTFOLIO_PROJECTS[(currentIdx + 1) % PORTFOLIO_PROJECTS.length] ??
    PORTFOLIO_PROJECTS[0]
  const prevProject =
    PORTFOLIO_PROJECTS[
      (currentIdx - 1 + PORTFOLIO_PROJECTS.length) % PORTFOLIO_PROJECTS.length
    ] ?? PORTFOLIO_PROJECTS[0]

  const [isNearBottom, setIsNearBottom] = useState(false)
  const minimapRailRef = useRef<HTMLDivElement>(null)
  const minimapIndicatorRef = useRef<HTMLSpanElement>(null)
  const scrollPctRef = useRef<HTMLParagraphElement>(null)
  const lastPctRef = useRef(-1)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    lastPctRef.current = -1
    if (scrollPctRef.current) {
      scrollPctRef.current.textContent = '0 %'
    }
    if (minimapIndicatorRef.current) {
      minimapIndicatorRef.current.style.top = '0%'
    }
  }, [project.slug])

  // Keyboard navigation (`ArrowDown` / `ArrowUp` jumps between media blocks, `Escape` returns to Projects)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        resetCursor()
        navigate('/projects')
        return
      }
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return

      const els = Array.from(
        document.querySelectorAll<HTMLElement>("[id^='media-']"),
      )
      if (!els.length) return

      const vpCenter = window.scrollY + window.innerHeight / 2
      let activeIdx = 0
      let bestDist = Number.POSITIVE_INFINITY
      els.forEach((el, idx) => {
        const rect = el.getBoundingClientRect()
        const center = rect.top + window.scrollY + rect.height / 2
        const dist = Math.abs(center - vpCenter)
        if (dist < bestDist) {
          bestDist = dist
          activeIdx = idx
        }
      })

      const nextIdx =
        event.key === 'ArrowDown'
          ? Math.min(els.length - 1, activeIdx + 1)
          : Math.max(0, activeIdx - 1)
      const target = els[nextIdx]
      if (target) {
        event.preventDefault()
        target.scrollIntoView({
          behavior: shouldReduceMotion ? 'auto' : 'smooth',
          block: 'center',
        })
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [navigate, resetCursor, shouldReduceMotion])

  // Live RAF sync for scroll percentage + right-hand minimap indicator box (`cathydolle.com` module 13669)
  useAnimationFrame(() => {
    const maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight,
    )
    const rawRatio = Math.min(Math.max(window.scrollY / maxScroll, 0), 1)
    const pct = Math.round(rawRatio * 100)

    if (pct !== lastPctRef.current) {
      lastPctRef.current = pct
      if (scrollPctRef.current) {
        scrollPctRef.current.textContent = `${pct} %`
      }
      setIsNearBottom(pct >= 94)
    }

    const railEl = minimapRailRef.current
    const indicatorEl = minimapIndicatorRef.current
    if (railEl && indicatorEl) {
      const railH = railEl.offsetHeight
      const boxH = indicatorEl.offsetHeight
      if (railH > boxH) {
        const topPct = rawRatio * ((railH - boxH) / railH) * 100
        indicatorEl.style.top = `${topPct.toFixed(3)}%`
      }
    }
  })

  const scrollToMediaIndex = (index: number) => {
    const el = document.getElementById(`media-${index}`)
    if (!el) return
    el.scrollIntoView({
      behavior: shouldReduceMotion ? 'auto' : 'smooth',
      block: 'center',
    })
  }

  return (
    <section
      aria-label={`${project.title} Case Study`}
      className="relative min-h-dvh w-full bg-[#fcfcfc] font-['Inter',sans-serif] text-black selection:bg-black selection:text-[#fcfcfc]"
    >
      {/* Main Centered-Left Editorial Column (`span-w-7 span-ml-2-wide`) */}
      <div className="mx-auto w-full px-4 py-[11vh] md:mx-0 md:ml-[17.5vw] md:w-[57vw] md:px-0 md:py-[10vh]">
        {/* Top Back Control */}
        <div className="mb-6 flex items-center justify-between text-[clamp(10px,0.72vw,12px)] font-medium uppercase">
          <button
            type="button"
            onClick={() => {
              resetCursor()
              navigate('/projects')
            }}
            onMouseEnter={() => setCursor({ hover: true })}
            onMouseLeave={resetCursor}
            className="inline-flex cursor-pointer items-center gap-1.5 font-medium uppercase text-black transition-opacity duration-200 hover:opacity-55"
          >
            <span aria-hidden="true">←</span>
            <span>Back</span>
          </button>

          <span className="tabular-nums opacity-50">
            {String(project.index).padStart(2, '0')} /{' '}
            {String(PORTFOLIO_PROJECTS.length).padStart(2, '0')}
          </span>
        </div>

        {/* Top Metadata Header Grid (Title + About / ROLES / LINK ↘) */}
        <header className="flex w-full flex-wrap gap-[0.56vw] text-[clamp(10px,0.72vw,12px)] leading-[1.15] text-black max-md:gap-y-6">
          {/* Col 1: Project Title + Description */}
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15, ease: CATHY_EASE }}
            className="flex w-full flex-col gap-3 md:w-[32.4vw]"
          >
            <h1 className="font-medium uppercase tracking-[0.01em]">
              {project.title}
            </h1>
            <p className="font-normal opacity-60 md:w-[17.5vw]">
              {project.summary}
            </p>
          </motion.div>

          {/* Col 2: ROLES */}
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.22, ease: CATHY_EASE }}
            className="flex w-1/2 flex-col gap-3 md:w-[16vw]"
          >
            <h2 className="font-medium uppercase">ROLES</h2>
            <ul className="font-normal uppercase opacity-60">
              {project.roles.map((role) => (
                <li key={role}>{role}</li>
              ))}
              <li>
                {project.location} · {project.year}
              </li>
            </ul>
          </motion.div>

          {/* Col 3: LINK ↘ */}
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.28, ease: CATHY_EASE }}
            className="flex flex-1 flex-col items-end gap-3 md:w-[7.7vw] md:items-start"
          >
            <a
              href={`/archives/focus?rel=${project.focusRel}`}
              onClick={(event) => {
                event.preventDefault()
                resetCursor()
                navigate(`/archives/focus?rel=${project.focusRel}`)
              }}
              onMouseEnter={() => setCursor({ hover: true })}
              onMouseLeave={resetCursor}
              className="flex cursor-pointer items-center gap-1.5 font-medium uppercase underline underline-offset-2 transition-opacity duration-200 hover:opacity-60"
            >
              <span>Focus</span>
              <svg
                width="14"
                height="14"
                viewBox="0 0 15 15"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M3.64645 3.64644C3.45118 3.8417 3.45118 4.15828 3.64645 4.35354L10.2929 11L6 11C5.72386 11 5.5 11.2239 5.5 11.5C5.5 11.7761 5.72386 12 6 12L11.5 12C11.6326 12 11.7598 11.9473 11.8536 11.8536C11.9473 11.7598 12 11.6326 12 11.5L12 5.99999C12 5.72385 11.7761 5.49999 11.5 5.49999C11.2239 5.49999 11 5.72385 11 5.99999V10.2929L4.35355 3.64643C4.15829 3.45117 3.84171 3.45117 3.64645 3.64644Z"
                  fill="currentColor"
                  fillRule="evenodd"
                  clipRule="evenodd"
                />
              </svg>
            </a>
          </motion.div>
        </header>

        {/* Main Vertical Media Stack (`gutter-gap-1 my-[8vh]`) */}
        <main className="my-[8vh] flex flex-col gap-[0.6vw] text-black max-md:mt-10 max-md:gap-2.5">
          {project.sections.map((section, idx) => (
            <CaseMediaBlock key={section.id} section={section} index={idx} />
          ))}
        </main>

        {/* Bottom Case Switcher Strip */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-black/10 pt-6 text-[clamp(10px,0.72vw,12px)] font-medium uppercase">
          <button
            type="button"
            onClick={() => {
              resetCursor()
              navigate(`/works/${prevProject.slug}`)
            }}
            onMouseEnter={() => setCursor({ hover: true })}
            onMouseLeave={resetCursor}
            className="cursor-pointer transition-opacity duration-200 hover:opacity-55"
          >
            ← Prev: {prevProject.title}
          </button>

          <button
            type="button"
            onClick={() => {
              resetCursor()
              navigate('/projects')
            }}
            onMouseEnter={() => setCursor({ hover: true })}
            onMouseLeave={resetCursor}
            className="cursor-pointer underline underline-offset-2 transition-opacity duration-200 hover:opacity-55"
          >
            All Projects ({String(PORTFOLIO_PROJECTS.length).padStart(2, '0')})
          </button>

          <button
            type="button"
            onClick={() => {
              resetCursor()
              navigate(`/works/${nextProject.slug}`)
            }}
            onMouseEnter={() => setCursor({ hover: true })}
            onMouseLeave={resetCursor}
            className="cursor-pointer transition-opacity duration-200 hover:opacity-55"
          >
            Next: {nextProject.title} →
          </button>
        </div>
      </div>

      {/* Right-Hand Fixed Vertical Minimap Rail (`fixed span-w-1 right-0 top-1/2 -translate-y-1/2`) */}
      <motion.aside
        aria-label="Project section navigator"
        initial={
          shouldReduceMotion
            ? { opacity: 1 }
            : { opacity: 0, filter: 'blur(5px)' }
        }
        animate={{ opacity: 1, filter: 'blur(0px)' }}
        transition={{ duration: 1.0, delay: 0.25, ease: CATHY_EASE }}
        className="fixed top-1/2 right-[0.8vw] z-40 hidden w-[7.7vw] -translate-y-1/2 items-center justify-center md:flex"
      >
        <div
          ref={minimapRailRef}
          className="relative flex w-full scale-[0.62] flex-col gap-[0.56vw]"
        >
          {/* Floating Scroll Position Indicator Box */}
          <span
            ref={minimapIndicatorRef}
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 z-50 aspect-[16/19] w-full scale-[1.1] border border-solid border-black"
          />

          {project.sections.map((section, idx) => {
            if (section.kind === 'image' || section.kind === 'panorama') {
              return (
                <button
                  key={`nav-${section.id}`}
                  type="button"
                  aria-label={`Jump to section ${idx + 1}`}
                  onClick={() => scrollToMediaIndex(idx)}
                  onMouseEnter={() => setCursor({ hover: true })}
                  onMouseLeave={resetCursor}
                  className="block w-full cursor-pointer overflow-hidden bg-[#f7f7f7] focus:outline-none"
                >
                  <img
                    src={section.src}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="aspect-video w-full object-cover transition-opacity duration-300 hover:opacity-65"
                  />
                </button>
              )
            }

            if (section.kind === 'double') {
              return (
                <button
                  key={`nav-${section.id}`}
                  type="button"
                  aria-label={`Jump to double section ${idx + 1}`}
                  onClick={() => scrollToMediaIndex(idx)}
                  onMouseEnter={() => setCursor({ hover: true })}
                  onMouseLeave={resetCursor}
                  className="flex aspect-video w-full cursor-pointer justify-between overflow-hidden transition-opacity duration-300 hover:opacity-60 focus:outline-none"
                >
                  <img
                    src={section.left.src}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="h-full w-[47%] bg-[#f7f7f7] object-cover"
                  />
                  <img
                    src={section.right.src}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="h-full w-[47%] bg-[#f7f7f7] object-cover"
                  />
                </button>
              )
            }

            return (
              <button
                key={`nav-${section.id}`}
                type="button"
                aria-label={`Jump to note section ${idx + 1}`}
                onClick={() => scrollToMediaIndex(idx)}
                onMouseEnter={() => setCursor({ hover: true })}
                onMouseLeave={resetCursor}
                className={`flex aspect-video w-full cursor-pointer flex-col justify-center gap-0.5 text-[0.3vw] leading-[0.42vw] text-black transition-opacity duration-300 hover:opacity-55 focus:outline-none ${
                  section.align === 'left'
                    ? 'items-start text-left'
                    : 'items-end text-right'
                }`}
              >
                <span className="font-bold uppercase">{section.title}</span>
                <span className="line-clamp-2 w-full font-normal opacity-60">
                  {section.content}
                </span>
              </button>
            )
          })}
        </div>
      </motion.aside>

      {/* Bottom Fixed Status Bar (`0 %` .. `100 %` on bottom-left, `PROJECTS` / `CONTACT` on bottom-right) */}
      <footer className="pointer-events-none fixed right-0 bottom-0 left-0 z-50 flex items-center justify-between p-[2.1vw] text-[clamp(10px,0.72vw,12px)] font-medium uppercase text-black md:p-[0.8vw]">
        <p ref={scrollPctRef} className="leading-[1.2] tabular-nums">
          0 %
        </p>

        {isNearBottom && (
          <button
            type="button"
            onClick={() => {
              resetCursor()
              navigate(`/works/${nextProject.slug}`)
            }}
            onMouseEnter={() => setCursor({ hover: true })}
            onMouseLeave={resetCursor}
            className="pointer-events-auto cursor-pointer tracking-[0.04em] underline underline-offset-2 transition-opacity duration-200 hover:opacity-60 max-md:hidden"
          >
            Next Work: {nextProject.title} →
          </button>
        )}

        <div className="pointer-events-auto flex items-center gap-5">
          <button
            type="button"
            onClick={() => {
              resetCursor()
              navigate('/projects')
            }}
            onMouseEnter={() => setCursor({ hover: true })}
            onMouseLeave={resetCursor}
            className="cursor-pointer transition-opacity duration-200 hover:opacity-55"
          >
            ← Back
          </button>
          <a
            href="mailto:hello@jayathra.studio"
            onMouseEnter={() => setCursor({ hover: true })}
            onMouseLeave={resetCursor}
            className="underline-offset-2 hover:underline"
          >
            Contact
          </a>
        </div>
      </footer>
    </section>
  )
}
