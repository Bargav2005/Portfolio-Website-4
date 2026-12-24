import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'motion/react'
import {
  DEFAULT_PALETTE,
  PORTFOLIO_CATEGORIES,
  type CategoryPhoto,
  type PortfolioCategory,
} from '../data/categoriesData'
import { useCursor } from './cursorContext'
import { getTimelineLength, tokenizeText } from './scrollIlluminate'
import { ScrollIlluminateText } from './ScrollIlluminateText'

interface ShowcaseIndexSectionProps {
  photographerName?: string
  categories?: PortfolioCategory[]
}

function CropMark({ className }: { className: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 18 18"
      className={`pointer-events-none absolute z-20 h-4 w-4 text-[#11110f]/75 ${className}`}
      fill="none"
    >
      <path d="M1 17V1H17" stroke="currentColor" strokeWidth="1.15" />
    </svg>
  )
}

function MireMark() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-[17px] w-[17px] text-[#11110f]"
      fill="none"
    >
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1" />
      <path d="M12 1v22M1 12h22" stroke="currentColor" strokeWidth="1" />
      <path d="M12 12L12 3A9 9 0 0 1 21 12Z" fill="currentColor" />
      <path d="M12 12L12 21A9 9 0 0 1 3 12Z" fill="currentColor" />
    </svg>
  )
}

export function ShowcaseIndexSection({
  photographerName = 'Jayathra',
  categories = PORTFOLIO_CATEGORIES,
}: ShowcaseIndexSectionProps) {
  const [hoveredCategoryId, setHoveredCategoryId] = useState<string | null>(null)
  const [activePhoto, setActivePhoto] = useState<{
    photo: CategoryPhoto
    side: 'left' | 'right'
  } | null>(null)
  const [paletteColors, setPaletteColors] = useState<string[]>(DEFAULT_PALETTE)
  const [photoStepByCategory, setPhotoStepByCategory] = useState<Record<string, number>>({})
  const shouldReduceMotion = useReducedMotion()
  const { setCursor, resetCursor } = useCursor()
  const navigate = useNavigate()
  const listRef = useRef<HTMLDivElement>(null)

  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ['start 92%', 'center 52%'],
  })

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 26,
    mass: 0.65,
  })

  const { categoryStartIndices, totalTimeline } = useMemo(() => {
    let cursor = 0
    const starts: number[] = []
    for (const cat of categories) {
      starts.push(cursor)
      cursor = tokenizeText(cat.title, cursor).nextIndex
    }
    return {
      categoryStartIndices: starts,
      totalTimeline: getTimelineLength(cursor),
    }
  }, [categories])

  // Preload stock images once so hover previews appear instantaneously
  useEffect(() => {
    categories.forEach((category) => {
      category.photos.forEach((photo) => {
        const img = new Image()
        img.src = photo.src
      })
    })
  }, [categories])

  const handleCategoryEnter = (category: PortfolioCategory, index: number) => {
    setHoveredCategoryId(category.id)
    setCursor({ hover: true })

    if (!category.photos.length) {
      setActivePhoto(null)
      setPaletteColors(DEFAULT_PALETTE)
      return
    }

    const step = photoStepByCategory[category.id] ?? 0
    const nextPhoto = category.photos[step % category.photos.length]
    const side: 'left' | 'right' = index % 2 === 0 ? 'right' : 'left'

    setPhotoStepByCategory((prev) => ({
      ...prev,
      [category.id]: step + 1,
    }))
    setActivePhoto({ photo: nextPhoto, side })
    setPaletteColors(nextPhoto.colors)
  }

  const handleCategoryLeave = () => {
    setHoveredCategoryId(null)
    setActivePhoto(null)
    setPaletteColors(DEFAULT_PALETTE)
    resetCursor()
  }

  const handleSelectCategory = (href: string) => {
    resetCursor()
    if (href.startsWith('#')) {
      const target = document.getElementById(href.slice(1))
      target?.scrollIntoView({ behavior: shouldReduceMotion ? 'auto' : 'smooth' })
      return
    }
    navigate(href)
  }

  return (
    <section
      id="work"
      aria-label="Photography Categories"
      className="relative z-10 flex min-h-dvh w-full items-center justify-center overflow-hidden bg-[#ffffff] text-[#11110f]"
    >
      {/* Top Centered Photographer Name */}
      <div className="pointer-events-none absolute top-3.5 right-0 left-0 z-20 flex justify-center">
        <span className="font-['Newsreader',Georgia,serif] text-[15px] tracking-[-0.01em] text-[#11110f]">
          {photographerName}
        </span>
      </div>

      {/* Four Corner Printer Crop Marks */}
      <CropMark className="top-3 left-3" />
      <CropMark className="top-3 right-3 rotate-90" />
      <CropMark className="bottom-3 left-3 -rotate-90" />
      <CropMark className="right-3 bottom-3 rotate-180" />

      {/* Left Color Calibration Strip (#palette) */}
      <aside
        aria-label="Color palette and quick categories"
        className="absolute top-1/2 left-2.5 z-20 hidden -translate-y-1/2 sm:block"
      >
        <ul className="flex flex-col">
          {categories.slice(0, 6).map((cat, idx) => (
            <li key={cat.id} className="group relative h-5 w-5">
              <a
                href={cat.href}
                onMouseEnter={() => handleCategoryEnter(cat, idx)}
                onMouseLeave={handleCategoryLeave}
                onClick={(event) => {
                  event.preventDefault()
                  handleSelectCategory(cat.href)
                }}
                className="flex h-full w-full items-center transition-colors duration-300 ease-out"
                style={{
                  backgroundColor: paletteColors[idx] ?? DEFAULT_PALETTE[idx],
                }}
              >
                <span className="pointer-events-none ml-7 whitespace-nowrap font-['Newsreader',Georgia,serif] text-sm text-[#11110f] opacity-0 transition-opacity duration-150 group-hover:opacity-100">
                  {cat.title}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </aside>

      {/* Right Registration Target Mark (#mire) */}
      <div className="group absolute top-1/2 right-2.5 z-20 hidden -translate-y-1/2 sm:block">
        <a
          href="/about"
          onMouseEnter={() => setCursor({ hover: true })}
          onMouseLeave={resetCursor}
          onClick={(event) => {
            event.preventDefault()
            handleSelectCategory('/about')
          }}
          aria-label="About Jayathra"
          className="relative flex items-center justify-center p-1"
        >
          <MireMark />
          <span className="pointer-events-none absolute right-8 whitespace-nowrap font-['Newsreader',Georgia,serif] text-sm text-[#11110f] opacity-0 transition-opacity duration-150 group-hover:opacity-100">
            About
          </span>
        </a>
      </div>

      {/* Alternating Left/Right Hover Image Preview Container */}
      <AnimatePresence>
        {activePhoto && (
          <motion.div
            key={activePhoto.photo.id}
            aria-hidden="true"
            initial={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.985 }
            }
            animate={
              shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }
            }
            exit={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.99 }
            }
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className={`pointer-events-none absolute top-1/2 z-0 hidden h-[calc(100%-88px)] w-[calc(50%-44px)] -translate-y-1/2 items-center sm:flex ${
              activePhoto.side === 'left'
                ? 'right-1/2 justify-end pr-6'
                : 'left-1/2 justify-start pl-6'
            }`}
          >
            <img
              src={activePhoto.photo.src}
              alt={activePhoto.photo.alt}
              className={`max-h-full max-w-[min(100%,760px)] object-contain ${
                activePhoto.side === 'left' ? 'object-right' : 'object-left'
              }`}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Centered Editorial Serif Category List with Scroll-Scrubbed Illumination */}
      <div
        ref={listRef}
        className="relative z-10 flex w-[calc(100%-60px)] flex-col items-center justify-center py-24 text-center lg:w-1/2"
      >
        {categories.map((category, index) => {
          const isHovered = hoveredCategoryId === category.id
          return (
            <div key={category.id} className="w-full leading-[1.06]">
              <a
                href={category.href}
                onMouseEnter={() => handleCategoryEnter(category, index)}
                onMouseLeave={handleCategoryLeave}
                onFocus={() => handleCategoryEnter(category, index)}
                onBlur={handleCategoryLeave}
                onClick={(event) => {
                  event.preventDefault()
                  handleSelectCategory(category.href)
                }}
                className="inline-block px-3 py-0.5"
              >
                <h2 className="relative inline-block font-['Newsreader',Georgia,serif] text-[clamp(2.1rem,3.4vw,3.5rem)] font-normal tracking-[-0.02em] text-[#11110f]">
                  <ScrollIlluminateText
                    text={category.title}
                    progress={smoothProgress}
                    startIndex={categoryStartIndices[index] ?? 0}
                    totalTimeline={totalTimeline}
                  />
                  {typeof category.count === 'number' && (
                    <sup
                      className={`ml-1 align-top font-['Newsreader',Georgia,serif] text-[0.95rem] tracking-[0.01em] text-[#11110f] transition-opacity duration-150 lg:absolute lg:top-[0.45em] lg:right-0 lg:translate-x-full lg:pl-1.5 ${
                        isHovered ? 'lg:opacity-100' : 'lg:opacity-0'
                      }`}
                    >
                      ({category.count})
                    </sup>
                  )}
                </h2>
              </a>
            </div>
          )
        })}
      </div>
    </section>
  )
}
