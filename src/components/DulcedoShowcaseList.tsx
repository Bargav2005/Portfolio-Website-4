import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react'
import { useCursor } from './cursorContext'
import { DULCEDO_EASE } from './showcaseConstants'

export interface DulcedoListPhoto {
  id: string
  src: string
  alt: string
}

export interface DulcedoListItem {
  id: string
  title: string
  href: string
  superscript?: string
  metaLeft?: string
  metaRight?: string
  photos: DulcedoListPhoto[]
}

interface DulcedoShowcaseListProps {
  items: DulcedoListItem[]
  titleSizeClass?: string
  verticalPaddingClass?: string
  onBeforeNavigate?: () => void
}

export function DulcedoShowcaseList({
  items,
  titleSizeClass = 'text-[clamp(2.35rem,0.52rem+7.39vw,6.25rem)]',
  verticalPaddingClass = 'py-2',
  onBeforeNavigate,
}: DulcedoShowcaseListProps) {
  const [activeId, setActiveId] = useState<string | null>(null)
  const [photoStepById, setPhotoStepById] = useState<Record<string, number>>({})
  const [zIndices, setZIndices] = useState<Record<string, number>>({})
  const zCounterRef = useRef(2)

  const listRef = useRef<HTMLUListElement>(null)
  const imageRefs = useRef<Record<string, HTMLDivElement | null>>({})
  const rafRef = useRef<number | null>(null)
  const lastMouseYRef = useRef<number | null>(null)

  const shouldReduceMotion = useReducedMotion()
  const isInView = useInView(listRef, { once: true, amount: 0.12 })
  const { setCursor, resetCursor } = useCursor()
  const navigate = useNavigate()

  // Preload preview frames so hover clip-path wipes reveal without flicker
  useEffect(() => {
    items.forEach((item) => {
      item.photos.forEach((photo) => {
        const img = new Image()
        img.src = photo.src
      })
    })
  }, [items])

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

  const handleItemEnter = (item: DulcedoListItem, event?: MouseEvent) => {
    if (event) {
      lastMouseYRef.current = event.clientY
      syncImageVerticalPosition(event.clientY)
    }
    setActiveId(item.id)
    setPhotoStepById((prev) => ({
      ...prev,
      [item.id]: (prev[item.id] ?? -1) + 1,
    }))
    zCounterRef.current += 1
    const nextZ = zCounterRef.current
    setZIndices((prev) => ({ ...prev, [item.id]: nextZ }))

    setCursor({ hover: true })
  }

  const handleItemLeave = () => {
    setActiveId(null)
    resetCursor()
  }

  const handleNavigate = (href: string) => {
    resetCursor()
    onBeforeNavigate?.()
    if (href.startsWith('#')) {
      document.getElementById(href.slice(1))?.scrollIntoView({
        behavior: shouldReduceMotion ? 'auto' : 'smooth',
      })
      return
    }
    navigate(href)
  }

  return (
    <ul
      ref={listRef}
      onMouseMove={handleListMouseMove}
      onMouseLeave={handleListMouseLeave}
      className="relative flex w-full flex-col"
    >
      {items.map((item, index) => {
        const isActive = activeId === item.id
        const photoStep = Math.max(0, photoStepById[item.id] ?? 0)
        const activePhoto = item.photos[photoStep % Math.max(1, item.photos.length)]

        return (
          <li
            key={item.id}
            data-category-item="true"
            onMouseEnter={(e) => handleItemEnter(item, e)}
            onMouseLeave={handleItemLeave}
            className="flex w-full"
          >
            <div className="relative flex w-full overflow-hidden">
              <a
                href={item.href}
                onClick={(event) => {
                  event.preventDefault()
                  handleNavigate(item.href)
                }}
                className={`group/row relative isolate block w-full cursor-pointer ${verticalPaddingClass} text-center text-[#0a0a0a] transition-colors duration-150 hover:bg-[#0a0a0a] hover:text-white focus:bg-[#0a0a0a] focus:text-white focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[#0a0a0a]`}
              >
                {item.metaLeft && (
                  <span className="pointer-events-none absolute top-1/2 left-[6vw] hidden -translate-y-1/2 font-['Inter',sans-serif] text-[11px] font-bold uppercase tracking-[0.08em] opacity-0 transition-opacity duration-150 group-hover/row:opacity-75 md:block">
                    {item.metaLeft}
                  </span>
                )}

                <span
                  className={`block font-['Inter',sans-serif] ${titleSizeClass} font-extrabold uppercase leading-[0.88] tracking-[-0.03em]`}
                >
                  <motion.span
                    initial={shouldReduceMotion ? { y: 0 } : { y: '105%' }}
                    animate={isInView || shouldReduceMotion ? { y: '0%' } : { y: '105%' }}
                    transition={{
                      duration: shouldReduceMotion ? 0.01 : 0.55,
                      delay: shouldReduceMotion ? 0 : index * 0.045,
                      ease: DULCEDO_EASE,
                    }}
                    className="inline-block will-change-transform"
                  >
                    {item.title}
                    {item.superscript && (
                      <sup className="ml-1.5 align-super text-[52%] font-extrabold tracking-[-0.02em]">
                        {item.superscript}
                      </sup>
                    )}
                  </motion.span>
                </span>

                {item.metaRight && (
                  <span className="pointer-events-none absolute top-1/2 right-[6vw] hidden -translate-y-1/2 font-['Inter',sans-serif] text-[11px] font-bold uppercase tracking-[0.08em] opacity-0 transition-opacity duration-150 group-hover/row:opacity-75 md:block">
                    {item.metaRight}
                  </span>
                )}
              </a>
            </div>

            {/* Cursor-Following Floating Portrait Preview (Dulcedo clip-path wipe) */}
            {activePhoto && (
              <div
                ref={(el) => {
                  imageRefs.current[item.id] = el
                }}
                aria-hidden="true"
                style={{ zIndex: zIndices[item.id] ?? 2 }}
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
  )
}
