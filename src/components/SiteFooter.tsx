import { useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { motion, useInView, useReducedMotion } from 'motion/react'
import { useCursor } from './cursorContext'

interface SiteFooterProps {
  brandName?: string
}

const SOCIAL_LINKS = [
  { label: 'Instagram', href: 'https://instagram.com' },
  { label: 'Behance', href: 'https://behance.net' },
  { label: 'Linkedin', href: 'https://linkedin.com' },
]

const FOOTER_LINKS = [
  { label: 'Selected Work', href: '/#work' },
  { label: 'Archives Index', href: '/archives' },
  { label: 'About Jayathra', href: '/about' },
  { label: 'Book a Shoot', href: 'mailto:hello@jayathra.studio' },
]

export function SiteFooter({ brandName = 'Jayathra' }: SiteFooterProps) {
  const footerRef = useRef<HTMLElement>(null)
  const isInView = useInView(footerRef, { once: true, amount: 0.2 })
  const shouldReduceMotion = useReducedMotion()
  const { setCursor, resetCursor } = useCursor()
  const navigate = useNavigate()
  const location = useLocation()

  const handleLinkClick = (href: string) => {
    resetCursor()
    if (href.startsWith('/#')) {
      const targetId = href.slice(2)
      if (location.pathname === '/') {
        document.getElementById(targetId)?.scrollIntoView({
          behavior: shouldReduceMotion ? 'auto' : 'smooth',
        })
      } else {
        navigate(href)
      }
      return
    }

    if (href.startsWith('/')) {
      navigate(href)
      return
    }

    window.location.href = href
  }

  const handleScrollTop = () => {
    resetCursor()
    window.scrollTo({
      top: 0,
      behavior: shouldReduceMotion ? 'auto' : 'smooth',
    })
  }

  return (
    <footer
      ref={footerRef}
      id="Footer"
      className="relative z-10 w-full overflow-hidden bg-black px-4 pt-6 pb-8 text-white sm:px-7 sm:pt-8 sm:pb-10"
    >
      {/* Subtle Top-Right Studio Credit */}
      <div className="flex justify-end">
        <span className="text-[11px] tracking-[0.02em] text-white/80 sm:text-xs">
          Photography by {brandName} Studio
        </span>
      </div>

      {/* Giant Centered Condensed Wordmark with 2-step Strobe Entrance */}
      <div className="my-16 flex justify-center sm:my-24">
        <motion.button
          type="button"
          onClick={handleScrollTop}
          onMouseEnter={() => setCursor({ hover: true })}
          onMouseLeave={resetCursor}
          aria-label={`${brandName} — back to top`}
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={
            shouldReduceMotion
              ? { opacity: 1 }
              : isInView
                ? { opacity: [0, 1, 0, 1] }
                : { opacity: 0 }
          }
          transition={
            shouldReduceMotion
              ? { duration: 0.01 }
              : {
                  duration: 0.36,
                  times: [0, 0.33, 0.66, 1],
                  ease: 'linear',
                }
          }
          className="cursor-pointer select-none font-['Barlow_Condensed',sans-serif] text-[clamp(4.25rem,17.5vw,13.5rem)] font-extrabold uppercase leading-[0.82] tracking-[-0.02em] text-[#e6e6e6] transition-opacity duration-200 hover:opacity-85"
        >
          {brandName}
        </motion.button>
      </div>

      {/* Bottom Centered Socials, Navigation Stack, and Corner Marks */}
      <div className="relative flex flex-col items-center">
        {/* Social Row */}
        <div className="mb-14 flex items-center justify-center gap-4 sm:mb-20">
          {SOCIAL_LINKS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              onMouseEnter={() => setCursor({ hover: true })}
              onMouseLeave={resetCursor}
              className="relative cursor-pointer text-xs tracking-[0.02em] text-white/95 after:absolute after:right-0 after:bottom-[-0.18em] after:left-0 after:h-px after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-200 hover:after:scale-x-100"
            >
              {item.label}
            </a>
          ))}
        </div>

        {/* Centered Vertical Links & Copyright Stack */}
        <div className="mb-14 flex flex-col items-center gap-1.5 text-center sm:mb-0">
          {FOOTER_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={(event) => {
                if (link.href.startsWith('/')) {
                  event.preventDefault()
                  handleLinkClick(link.href)
                }
              }}
              onMouseEnter={() => setCursor({ hover: true })}
              onMouseLeave={resetCursor}
              className="relative cursor-pointer text-xs leading-[1.4] tracking-[0.02em] text-white/90 after:absolute after:right-0 after:bottom-[-0.12em] after:left-0 after:h-px after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-200 hover:after:scale-x-100"
            >
              {link.label}
            </a>
          ))}
          <span className="mt-0.5 text-xs leading-[1.4] tracking-[0.02em] text-white/60">
            © 2026 {brandName} Studio
          </span>
        </div>

        {/* Bottom-Left Studio Stamp & Location */}
        <div className="flex items-end gap-4 sm:absolute sm:bottom-0 sm:left-0">
          <span className="font-['Newsreader',Georgia,serif] text-xl italic leading-none tracking-[-0.02em] text-white sm:text-2xl">
            {brandName.toLowerCase()}
          </span>
          <span className="text-[10px] leading-[1.2] tracking-[0.03em] text-white/70">
            Independent Photography
            <br />
            Mumbai, India
          </span>
        </div>

        {/* Bottom-Right Locale & Top Control */}
        <div className="mt-6 flex items-center gap-3 text-xs tracking-[0.02em] sm:absolute sm:right-0 sm:bottom-0 sm:mt-0">
          <span className="text-white/55">IN</span>
          <span className="font-['Barlow_Condensed',sans-serif] text-sm font-extrabold uppercase tracking-[-0.01em] text-white">
            ENG
          </span>
          <button
            type="button"
            onClick={handleScrollTop}
            onMouseEnter={() => setCursor({ hover: true })}
            onMouseLeave={resetCursor}
            className="ml-2 cursor-pointer text-white/80 transition-colors duration-150 hover:text-white"
          >
            Top ↑
          </button>
        </div>
      </div>
    </footer>
  )
}
