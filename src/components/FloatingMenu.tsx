import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useCursor } from './cursorContext'

interface MenuItem {
  label: string
  href: string
  hoverTitle: string
  cursorBg: string
  cursorFg: string
}

interface FloatingMenuProps {
  brandName?: string
  heroId?: string
  forceShow?: boolean
  hideRightPill?: boolean
  items?: MenuItem[]
  ctaHref?: string
  ctaLabel?: string
}

const DEFAULT_ITEMS: MenuItem[] = [
  {
    label: 'Home',
    href: '/#hero',
    hoverTitle: 'Back to top',
    cursorBg: '#11110f',
    cursorFg: '#f8f8f6',
  },
  {
    label: 'Work',
    href: '/#work',
    hoverTitle: 'See galleries',
    cursorBg: '#ffd83d',
    cursorFg: '#11110f',
  },
  {
    label: 'Projects',
    href: '/projects',
    hoverTitle: 'Selected works',
    cursorBg: '#11110f',
    cursorFg: '#ffd83d',
  },
  {
    label: 'Archives',
    href: '/archives',
    hoverTitle: 'Browse index',
    cursorBg: '#11110f',
    cursorFg: '#f8f8f6',
  },
  {
    label: 'About',
    href: '/about',
    hoverTitle: 'My story',
    cursorBg: '#11110f',
    cursorFg: '#ffd83d',
  },
]

const SOCIAL_LINKS = [
  { label: 'Instagram', href: 'https://instagram.com' },
  { label: 'Behance', href: 'https://behance.net' },
  { label: 'Email', href: 'mailto:hello@jayathra.studio' },
]

const MENU_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]
const HOVER_SPRING = { type: 'spring' as const, stiffness: 400, damping: 30 }
const ROLL_VARIANTS = {
  rest: { y: '0%' },
  hovered: { y: '-120%' },
}

export function FloatingMenu({
  brandName = 'Jayathra',
  heroId = 'hero',
  forceShow = false,
  hideRightPill = false,
  items = DEFAULT_ITEMS,
  ctaHref = 'mailto:hello@jayathra.studio',
  ctaLabel = 'Talk to me',
}: FloatingMenuProps) {
  const [isPastHero, setIsPastHero] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const [isPillHovered, setIsPillHovered] = useState(false)
  const [activeHref, setActiveHref] = useState<string | null>(null)
  const shouldReduceMotion = useReducedMotion()
  const { setCursor, resetCursor } = useCursor()
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    if (forceShow) return
    const checkScroll = () => {
      const heroEl = document.getElementById(heroId)
      const heroViewport = heroEl
        ? Math.min(heroEl.offsetHeight, window.innerHeight)
        : window.innerHeight
      const threshold = heroViewport * 0.65
      setIsPastHero(window.scrollY >= threshold)
    }

    checkScroll()
    window.addEventListener('scroll', checkScroll, { passive: true })
    window.addEventListener('resize', checkScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', checkScroll)
      window.removeEventListener('resize', checkScroll)
    }
  }, [forceShow, heroId, location.pathname])

  useEffect(() => {
    if (isOpen) {
      setCursor({ bg: '#11110f', fg: '#f8f8f6' })
    } else {
      resetCursor()
    }
  }, [isOpen, resetCursor, setCursor])

  useEffect(() => {
    if (!isOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  const handleNavigate = (href: string) => {
    setActiveHref(href)
    resetCursor()
    window.setTimeout(() => {
      setIsOpen(false)
      setActiveHref(null)

      if (href.startsWith('/#')) {
        const hashId = href.slice(2)
        if (location.pathname === '/') {
          window.setTimeout(() => {
            document
              .getElementById(hashId)
              ?.scrollIntoView({ behavior: shouldReduceMotion ? 'auto' : 'smooth' })
          }, 260)
        } else {
          if (href.startsWith('mailto:') || href.startsWith('http')) {
        window.location.href = href
        return
      }

      navigate(href)
        }
        return
      }

      if (href.startsWith('#')) {
        const hashId = href.slice(1)
        window.setTimeout(() => {
          document
            .getElementById(hashId)
            ?.scrollIntoView({ behavior: shouldReduceMotion ? 'auto' : 'smooth' })
        }, 260)
        return
      }

      if (href.startsWith('mailto:') || href.startsWith('http')) {
        window.location.href = href
        return
      }

      navigate(href)
    }, 120)
  }

  const restoreMenuDot = () => {
    if (isOpen) {
      setCursor({ bg: '#11110f', fg: '#f8f8f6' })
    } else {
      resetCursor()
    }
  }

  const showControls = forceShow || isPastHero || isOpen

  return (
    <>
      {/* Floating RocketPanda-inspired Pill Controls */}
      <AnimatePresence>
        {showControls && (
          <motion.div
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -18 }}
            animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -18 }}
            transition={{ duration: 0.35, ease: MENU_EASE }}
            className="pointer-events-none fixed top-0 right-0 left-0 z-[160] flex items-center justify-between px-[7vw] pt-[4vw] sm:pt-[2vw]"
          >
            {/* Left Hamburger / Close Pill */}
            <motion.button
              type="button"
              onClick={() => setIsOpen((prev) => !prev)}
              onMouseEnter={() => {
                setIsPillHovered(true)
                setCursor({ hover: true, bg: isOpen ? '#ffd83d' : '#11110f' })
              }}
              onMouseLeave={() => {
                setIsPillHovered(false)
                restoreMenuDot()
              }}
              aria-expanded={isOpen}
              aria-label={isOpen ? 'Close menu' : 'Open menu'}
              title={isOpen ? 'Close menu' : 'Open menu'}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.94 }}
              className={`pointer-events-auto flex h-10 w-16 cursor-pointer items-center justify-center rounded-full border transition-colors duration-300 sm:h-11 sm:w-[4.5rem] ${
                isOpen
                  ? 'border-[#11110f] bg-[#11110f] text-[#f8f8f6] shadow-[0_8px_24px_rgba(17,17,15,0.22)]'
                  : 'border-[#11110f]/12 bg-[#f8f8f6]/95 text-[#11110f] shadow-[0_6px_24px_rgba(17,17,15,0.12)] backdrop-blur-md hover:border-[#ffd83d] hover:bg-[#ffd83d]'
              }`}
            >
              <span className="relative flex h-4 w-6 items-center justify-center" aria-hidden="true">
                <motion.span
                  className="absolute h-[2.5px] w-6 rounded-full bg-current"
                  animate={
                    isOpen
                      ? { y: 0, x: 0, scaleX: 0.9, rotate: 45 }
                      : {
                          y: -4,
                          x: isPillHovered ? 3 : 0,
                          scaleX: isPillHovered ? 0.75 : 1,
                          rotate: 0,
                        }
                  }
                  transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                />
                <motion.span
                  className="absolute h-[2.5px] w-6 rounded-full bg-current"
                  animate={
                    isOpen
                      ? { y: 0, x: 0, scaleX: 0.9, rotate: -45 }
                      : {
                          y: 4,
                          x: isPillHovered ? -3 : 0,
                          scaleX: isPillHovered ? 0.75 : 1,
                          rotate: 0,
                        }
                  }
                  transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                />
              </span>
            </motion.button>

            {/* Center Wordmark visible when Menu Overlay is Open */}
            <AnimatePresence>
              {isOpen && (
                <motion.span
                  initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                  animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                  exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.3, ease: MENU_EASE }}
                  className="pointer-events-none text-xs font-medium uppercase tracking-[0.22em] text-[#11110f]"
                >
                  {brandName}
                </motion.span>
              )}
            </AnimatePresence>

            {/* Right Quick Contact Pill aligned with Hero CTA */}
            {!hideRightPill || isOpen ? (
              <motion.a
                href={ctaHref}
                onMouseEnter={() =>
                  setCursor({ text: 'Book shoot', bg: '#11110f', fg: '#ffd83d' })
                }
                onMouseLeave={restoreMenuDot}
                onClick={(event) => {
                  if (ctaHref.startsWith('#') || ctaHref.startsWith('/')) {
                    event.preventDefault()
                    handleNavigate(ctaHref)
                  }
                }}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
                className="pointer-events-auto flex h-10 items-center gap-2 rounded-full border border-[#11110f]/12 bg-[#ffd83d] px-4 text-xs font-medium tracking-[-0.02em] text-[#11110f] shadow-[0_6px_24px_rgba(255,216,61,0.28)] transition-transform duration-300 hover:scale-[1.03] sm:h-11 sm:px-5 sm:text-sm"
              >
                <span className="h-2.5 w-2.5 rounded-[3px] bg-[#11110f]" aria-hidden="true" />
                <span>{ctaLabel}</span>
              </motion.a>
            ) : (
              <span className="w-16 sm:w-[4.5rem]" aria-hidden="true" />
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fullscreen Menu Section Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.aside
            aria-label="Full screen navigation menu"
            data-lenis-prevent="true"
            initial={shouldReduceMotion ? { opacity: 0 } : { y: '-100%' }}
            animate={shouldReduceMotion ? { opacity: 1 } : { y: '0%' }}
            exit={shouldReduceMotion ? { opacity: 0 } : { y: '-100%' }}
            transition={{
              duration: shouldReduceMotion ? 0.2 : 0.75,
              ease: MENU_EASE,
            }}
            className="fixed inset-0 z-[150] flex h-dvh w-full flex-col items-center justify-center overflow-hidden bg-[#f8f8f6] px-[7vw] text-[#11110f]"
          >
            {/* Primary Giant Stacked Navigation Links */}
            <nav aria-label="Fullscreen Menu" className="relative z-10 flex flex-col items-center">
              <ul className="flex flex-col items-center gap-1 sm:gap-0.5">
                {items.map((item, idx) => (
                  <li
                    key={item.label}
                    className="overflow-hidden"
                    onMouseEnter={() =>
                      setCursor({
                        text: item.hoverTitle,
                        bg: item.cursorBg,
                        fg: item.cursorFg,
                      })
                    }
                    onMouseLeave={restoreMenuDot}
                  >
                    <motion.div
                      className="overflow-hidden"
                      initial={shouldReduceMotion ? { opacity: 0 } : { y: '100%' }}
                      animate={shouldReduceMotion ? { opacity: 1 } : { y: '0%' }}
                      exit={shouldReduceMotion ? { opacity: 0 } : { y: '100%' }}
                      transition={{
                        duration: shouldReduceMotion ? 0.2 : 0.7,
                        delay: shouldReduceMotion ? 0 : 0.22 + idx * 0.08,
                        ease: MENU_EASE,
                      }}
                    >
                      <motion.a
                        href={item.href}
                        initial="rest"
                        whileHover={shouldReduceMotion ? undefined : 'hovered'}
                        animate={activeHref === item.href ? 'hovered' : 'rest'}
                        onClick={(event) => {
                          event.preventDefault()
                          handleNavigate(item.href)
                        }}
                        className="block cursor-pointer overflow-hidden"
                      >
                        <motion.span
                          variants={shouldReduceMotion ? undefined : ROLL_VARIANTS}
                          transition={HOVER_SPRING}
                          className="relative block text-center text-[13vw] font-semibold uppercase leading-[1.02] tracking-[-0.04em] text-[#11110f] sm:text-[7.5vw] sm:leading-[0.94]"
                        >
                          <span>{item.label}</span>
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute top-[120%] right-0 left-0 text-[#ffd83d] [-webkit-text-stroke:1px_rgba(17,17,15,0.2)]"
                          >
                            {item.label}
                          </span>
                        </motion.span>
                      </motion.a>
                    </motion.div>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Bottom Menu Footer Strip */}
            <motion.ul
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
              animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
              transition={{
                duration: 0.5,
                delay: shouldReduceMotion ? 0 : 0.45,
                ease: MENU_EASE,
              }}
              className="absolute right-0 bottom-7 left-0 z-10 mx-auto flex flex-wrap items-center justify-center gap-y-2 px-[7vw] text-xs font-medium uppercase tracking-[0.04em] text-[#11110f] sm:bottom-10"
            >
              <li className="flex items-center overflow-hidden">
                <span className="px-4 py-1">© 2026 {brandName} · India</span>
              </li>

              {SOCIAL_LINKS.map((social) => (
                <li
                  key={social.label}
                  className="flex items-center overflow-hidden before:hidden sm:before:inline-block sm:before:h-px sm:before:w-[4.5vw] sm:before:bg-[#11110f]/30"
                >
                  <motion.a
                    href={social.href}
                    target={social.href.startsWith('http') ? '_blank' : undefined}
                    rel={social.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                    initial="rest"
                    whileHover={shouldReduceMotion ? undefined : 'hovered'}
                    onMouseEnter={() =>
                      setCursor({ text: 'Open link', bg: '#11110f', fg: '#f8f8f6' })
                    }
                    onMouseLeave={restoreMenuDot}
                    className="block overflow-hidden px-4 py-1 leading-none"
                  >
                    <motion.span
                      variants={shouldReduceMotion ? undefined : ROLL_VARIANTS}
                      transition={HOVER_SPRING}
                      className="relative block"
                    >
                      <span>{social.label}</span>
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-[120%] right-0 left-0 text-center text-[#ffd83d] [-webkit-text-stroke:0.6px_rgba(17,17,15,0.28)]"
                      >
                        {social.label}
                      </span>
                    </motion.span>
                  </motion.a>
                </li>
              ))}

              <li className="hidden items-center overflow-hidden before:inline-block before:h-px before:w-[4.5vw] before:bg-[#11110f]/30 sm:flex">
                <motion.button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  initial="rest"
                  whileHover={shouldReduceMotion ? undefined : 'hovered'}
                  onMouseEnter={() => setCursor({ hover: true, bg: '#11110f' })}
                  onMouseLeave={restoreMenuDot}
                  className="block cursor-pointer overflow-hidden px-4 py-1 leading-none text-[#11110f]/55"
                >
                  <motion.span
                    variants={shouldReduceMotion ? undefined : ROLL_VARIANTS}
                    transition={HOVER_SPRING}
                    className="relative block"
                  >
                    <span>esc to close</span>
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-[120%] right-0 left-0 text-center text-[#11110f]"
                    >
                      close
                    </span>
                  </motion.span>
                </motion.button>
              </li>
            </motion.ul>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  )
}
