import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react'
import { PORTFOLIO_CATEGORIES, type PortfolioCategory } from '../data/categoriesData'
import { useCursor } from './cursorContext'

interface ShowcaseIndexSectionProps {
  photographerName?: string
  categories?: PortfolioCategory[]
}

const DULCEDO_EASE: [number, number, number, number] = [0.5, 0, 0, 1]

export function ShowcaseIndexSection({
  photographerName = 'Jayathra',
  categories = PORTFOLIO_CATEGORIES,
}: ShowcaseIndexSectionProps) {
  const [activeId, setActiveId] = useState<string | null>(null)
  const [openAccordionId, setOpenAccordionId] = useState<string | null>(null)
  const [photoStepByCategory, setPhotoStepByCategory] = useState<Record<string, number>>({})
  const [zIndices, setZIndices] = useState<Record<string, number>>({})
  const zCounterRef = useRef(2)

  const listRef = useRef<HTMLUListElement>(null)
  const imageRefs = useRef<Record<string, HTMLDivElement | null>>({})
  const rafRef = useRef<number | null>(null)
  const lastMouseYRef = useRef<number | null>(null)

  const shouldReduceMotion = useReducedMotion()
  const isInView = useInView(listRef, { once: true, amount: 0.2 })
  const { setCursor, resetCursor } = useCursor()
  const navigate = useNavigate()

  // Keep only the 5 photography categories (exclude any legacy 'about' entry)
  const visibleCategories = categories.filter((cat) => cat.id !== 'about')

  // Preload category preview images so hover wipe reveals instantaneously
  useEffect(() => {
    visibleCategories.forEach((cat) => {
      cat.photos.forEach((photo) => {
        const img = new Image()
        img.src = photo.src
      })
    })
  }, [visibleCategories])

  // Close accordion on outside click (matching Dulcedo behavior)
  useEffect(() => {
    if (!openAccordionId) return
    const handleDocClick = (event: globalThis.MouseEvent) => {
      const target = event.target as HTMLElement | null
      if (!target?.closest('[data-category-item="true"]')) {
        setOpenAccordionId(null)
      }
    }
    document.addEventListener('click', handleDocClick)
    return () => document.removeEventListener('click', handleDocClick)
  }, [openAccordionId])

  const syncImageVerticalPosition = (clientY: number) => {
    const listEl = listRef.current
    if (!listEl) return
    const rect = listEl.getBoundingClientRect()
    const topPx = Math.min(Math.max(clientY - rect.top, 0), rect.height)
    Object.values(imageRefs.current).forEach((el) => {
      if (el) {
        el.style.top = `${topPx}px`
      }
    })
  }

  useEffect(() => {
    const handleScrollOrResize = () => {
      if (!activeId || lastMouseYRef.current === null) return
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      rafRef.current = requestAnimationFrame(() => {
        if (lastMouseYRef.current !== null) {
          syncImageVerticalPosition(lastMouseYRef.current)
        }
        rafRef.current = null
      })
    }

    window.addEventListener('scroll', handleScrollOrResize, { passive: true })
    window.addEventListener('resize', handleScrollOrResize, { passive: true })
    return () => {
      window.removeEventListener('scroll', handleScrollOrResize)
      window.removeEventListener('resize', handleScrollOrResize)
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [activeId])

  const handleListMouseMove = (event: MouseEvent<HTMLUListElement>) => {
    lastMouseYRef.current = event.clientY
    if (!activeId) return
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    const clientY = event.clientY
    rafRef.current = requestAnimationFrame(() => {
      syncImageVerticalPosition(clientY)
      rafRef.current = null
    })
  }

  const handleListMouseLeave = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    setActiveId(null)
    resetCursor()
  }

  const handleItemEnter = (category: PortfolioCategory, event?: MouseEvent) => {
    if (event) {
      lastMouseYRef.current = event.clientY
      syncImageVerticalPosition(event.clientY)
    }
    setActiveId(category.id)
    setPhotoStepByCategory((prev) => ({
      ...prev,
      [category.id]: (prev[category.id] ?? -1) + 1,
    }))
    zCounterRef.current += 1
    const nextZ = zCounterRef.current
    setZIndices((prev) => ({ ...prev, [category.id]: nextZ }))

    setCursor({ hover: true })
  }

  const handleItemLeave = () => {
    setActiveId(null)
    resetCursor()
  }

  const handleNavigate = (href: string) => {
    resetCursor()
    if (href.startsWith('#')) {
      document.getElementById(href.slice(1))?.scrollIntoView({
        behavior: shouldReduceMotion ? 'auto' : 'smooth',
      })
      return
    }
    navigate(href)
  }

  return (
    <section
      id="work"
      aria-label="Photography Categories"
      className="relative z-10 flex min-h-dvh w-full flex-col items-center justify-center bg-[#f4f4f4] py-28 text-[#0a0a0a] [overflow-x:clip] sm:py-36"
    >
      {/* Top Centered Brand Wordmark */}
      <div className="pointer-events-none absolute top-7 right-0 left-0 z-20 flex justify-center sm:top-8">
        <span className="font-['Instrument_Serif',Georgia,serif] text-xl uppercase tracking-[0.14em] text-[#0a0a0a] sm:text-2xl">
          {photographerName}
        </span>
      </div>

      {/* Dulcedo-Inspired Full-Width Stacked Category Listing */}
      <div className="w-full">
        <ul
          ref={listRef}
          onMouseMove={handleListMouseMove}
          onMouseLeave={handleListMouseLeave}
          className="relative flex w-full flex-col"
        >
          {visibleCategories.map((category, index) => {
            const hasAccordion = Boolean(category.sublinks?.length)
            const isOpen = openAccordionId === category.id
            const isActive = activeId === category.id && !isOpen
            const photoStep = Math.max(0, photoStepByCategory[category.id] ?? 0)
            const activePhoto =
              category.photos[photoStep % Math.max(1, category.photos.length)]

            return (
              <li
                key={category.id}
                data-category-item="true"
                onMouseEnter={(e) => handleItemEnter(category, e)}
                onMouseLeave={handleItemLeave}
                className="flex w-full"
              >
                <div className="relative flex w-full overflow-hidden">
                  {hasAccordion ? (
                    <div
                      className={`w-full transition-colors duration-150 ${
                        isOpen || activeId === category.id
                          ? 'bg-[#0a0a0a] text-white'
                          : 'text-[#0a0a0a]'
                      }`}
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => {
                          setOpenAccordionId((prev) =>
                            prev === category.id ? null : category.id,
                          )
                        }}
                        className="relative isolate w-full cursor-pointer py-2.5 text-center focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[#0a0a0a]"
                      >
                        <span className="block font-['Inter',sans-serif] text-[clamp(2.35rem,0.52rem+7.39vw,6.25rem)] font-extrabold uppercase leading-[0.88] tracking-[-0.03em]">
                          <motion.span
                            initial={shouldReduceMotion ? { y: 0 } : { y: '105%' }}
                            animate={
                              isInView || shouldReduceMotion ? { y: '0%' } : { y: '105%' }
                            }
                            transition={{
                              duration: shouldReduceMotion ? 0.01 : 0.55,
                              delay: shouldReduceMotion ? 0 : index * 0.05,
                              ease: DULCEDO_EASE,
                            }}
                            className="inline-block will-change-transform"
                          >
                            {category.title}
                            <sup className="ml-1.5 align-super text-[52%] font-extrabold tracking-[-0.02em]">
                              {isOpen ? '(–)' : '(+)'}
                            </sup>
                          </motion.span>
                        </span>
                      </button>

                      {/* CSS Grid 0fr -> 1fr Expandable Accordion */}
                      <div
                        className={`grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.5,0,0,1)] ${
                          isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                        }`}
                      >
                        <div className="overflow-hidden">
                          <div
                            className={`block px-[7vw] pt-10 pb-6 text-left transition-opacity duration-200 ${
                              isOpen ? 'visible opacity-100' : 'invisible opacity-0'
                            }`}
                          >
                            <div className="grid grid-cols-12 gap-x-6 gap-y-8">
                              <div className="col-span-12 sm:col-span-4">
                                <p className="block font-['Inter',sans-serif] text-xs font-extrabold uppercase leading-[1.2] tracking-[-0.02em] text-white/90 sm:text-sm">
                                  {category.description}
                                </p>
                              </div>

                              <div className="col-span-12 sm:col-span-6 sm:col-start-7">
                                <div className="flex flex-col">
                                  {category.sublinks?.map((sublink) => (
                                    <a
                                      key={sublink.label}
                                      href={sublink.href}
                                      onClick={(e) => {
                                        e.preventDefault()
                                        handleNavigate(sublink.href)
                                      }}
                                      onMouseEnter={() => setCursor({ hover: true })}
                                      onMouseLeave={() => setCursor({ hover: true })}
                                      className="group/sub relative flex items-center justify-between border-t border-[#393939] px-2 py-2 font-['Inter',sans-serif] text-[clamp(1.25rem,1rem+1vw,2rem)] font-extrabold uppercase leading-none tracking-[-0.03em] text-white transition-colors duration-150 hover:bg-white hover:text-[#0a0a0a]"
                                    >
                                      <span>{sublink.label}</span>
                                      <span className="font-['Inter',sans-serif] text-xs font-normal tracking-normal normal-case opacity-0 transition-opacity duration-150 group-hover/sub:opacity-100 sm:text-sm">
                                        {sublink.hint}
                                      </span>
                                    </a>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <a
                      href={category.href}
                      onClick={(event) => {
                        event.preventDefault()
                        handleNavigate(category.href)
                      }}
                      className="relative isolate block w-full cursor-pointer py-2 text-center text-[#0a0a0a] transition-colors duration-150 hover:bg-[#0a0a0a] hover:text-white focus:bg-[#0a0a0a] focus:text-white focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[#0a0a0a]"
                    >
                      <span className="block font-['Inter',sans-serif] text-[clamp(2.35rem,0.52rem+7.39vw,6.25rem)] font-extrabold uppercase leading-[0.88] tracking-[-0.03em]">
                        <motion.span
                          initial={shouldReduceMotion ? { y: 0 } : { y: '105%' }}
                          animate={
                            isInView || shouldReduceMotion ? { y: '0%' } : { y: '105%' }
                          }
                          transition={{
                            duration: shouldReduceMotion ? 0.01 : 0.55,
                            delay: shouldReduceMotion ? 0 : index * 0.05,
                            ease: DULCEDO_EASE,
                          }}
                          className="inline-block will-change-transform"
                        >
                          {category.title}
                        </motion.span>
                      </span>
                    </a>
                  )}
                </div>

                {/* Cursor-Following Floating Portrait Preview (Dulcedo clip-path wipe) */}
                {activePhoto && (
                  <div
                    ref={(el) => {
                      imageRefs.current[category.id] = el
                    }}
                    aria-hidden="true"
                    style={{ zIndex: zIndices[category.id] ?? 2 }}
                    className="pointer-events-none absolute top-1/2 right-[4%] hidden w-[200px] -translate-y-1/2 lg:block xl:right-[8.33%] 2xl:right-[15%]"
                  >
                    <AnimatePresence>
                      {isActive && (
                        <motion.div
                          key={activePhoto.id}
                          initial={
                            shouldReduceMotion
                              ? { opacity: 0 }
                              : { clipPath: 'inset(0% 0% 100% 0%)' }
                          }
                          animate={
                            shouldReduceMotion
                              ? { opacity: 1 }
                              : { clipPath: 'inset(0% 0% 0% 0%)' }
                          }
                          exit={
                            shouldReduceMotion
                              ? { opacity: 0 }
                              : { clipPath: 'inset(100% 0% 0% 0%)' }
                          }
                          transition={{
                            duration: shouldReduceMotion ? 0.1 : 0.3,
                            ease: DULCEDO_EASE,
                          }}
                          className="aspect-[203/310] w-full overflow-hidden bg-[#0a0a0a]/5 shadow-[0_18px_40px_rgba(10,10,10,0.16)]"
                        >
                          <motion.img
                            src={activePhoto.src}
                            alt={activePhoto.alt}
                            initial={shouldReduceMotion ? undefined : { scale: 1.1 }}
                            animate={shouldReduceMotion ? undefined : { scale: 1.001 }}
                            exit={shouldReduceMotion ? undefined : { scale: 1.06 }}
                            transition={{ duration: 0.45, ease: DULCEDO_EASE }}
                            className="h-full w-full object-cover"
                          />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
              </li>
            )
          })}
        </ul>

        {/* Bottom Uppercase Studio Description matching Dulcedo */}
        <div className="mx-auto mt-10 max-w-[34rem] px-6 sm:mt-12">
          <p className="text-center font-['Inter',sans-serif] text-[11px] font-extrabold uppercase leading-[1.2] tracking-[-0.02em] text-[#0a0a0a] sm:text-xs">
            {photographerName.toUpperCase()}® IS AN INDEPENDENT PHOTOGRAPHY STUDIO BASED
            IN MUMBAI, CAPTURING HONEST PORTRAITS, QUIET ATMOSPHERE AND VISUAL STORIES
            ACROSS INDIA.
          </p>
        </div>
      </div>
    </section>
  )
}
