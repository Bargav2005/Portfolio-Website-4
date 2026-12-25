import { useEffect, useMemo } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import { DulcedoShowcaseList, type DulcedoListItem } from '../components/DulcedoShowcaseList'
import { DULCEDO_EASE } from '../components/showcaseConstants'
import { useCursor } from '../components/cursorContext'
import {
  PORTFOLIO_PROJECTS,
  type PortfolioProject,
  type ProjectCategoryId,
  type ProjectMediaSection,
} from '../data/projectsData'

interface ProjectsPageProps {
  photographerName?: string
  projects?: PortfolioProject[]
}

const FILTER_TABS: Array<{ id: 'all' | ProjectCategoryId; label: string }> = [
  { id: 'all', label: 'All Projects' },
  { id: 'art', label: 'Art' },
  { id: 'travel', label: 'Travel' },
  { id: 'fashion', label: 'Fashion' },
  { id: 'portrait', label: 'Portrait' },
  { id: 'still-life', label: 'Still-Life' },
]

function extractPreviewPhotos(sections: ProjectMediaSection[]) {
  const photos: Array<{ id: string; src: string; alt: string }> = []
  sections.forEach((sec) => {
    if (sec.kind === 'image' || sec.kind === 'panorama') {
      photos.push({ id: sec.id, src: sec.src, alt: sec.alt })
    } else if (sec.kind === 'double') {
      photos.push({ id: `${sec.id}-l`, src: sec.left.src, alt: sec.left.alt })
      photos.push({ id: `${sec.id}-r`, src: sec.right.src, alt: sec.right.alt })
    }
  })
  return photos
}

export function ProjectsPage({
  photographerName = 'Jayathra',
  projects = PORTFOLIO_PROJECTS,
}: ProjectsPageProps) {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const shouldReduceMotion = useReducedMotion()
  const { setCursor, resetCursor } = useCursor()

  const categoryParam = searchParams.get('category') as ProjectCategoryId | null
  const activeFilter: 'all' | ProjectCategoryId =
    categoryParam && FILTER_TABS.some((t) => t.id === categoryParam)
      ? categoryParam
      : 'all'

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [])

  const visibleProjects = useMemo(() => {
    if (activeFilter === 'all') return projects
    return projects.filter((project) => project.categoryId === activeFilter)
  }, [activeFilter, projects])

  const listItems: DulcedoListItem[] = useMemo(
    () =>
      visibleProjects.map((project) => ({
        id: project.slug,
        title: project.title,
        href: `/works/${project.slug}`,
        metaLeft: `${String(project.index).padStart(2, '0')} · ${project.client}`,
        metaRight: `${project.categoryLabel} · ${project.year}`,
        photos: [
          {
            id: `${project.slug}-preview`,
            src: project.previewSrc,
            alt: project.previewAlt,
          },
          ...extractPreviewPhotos(project.sections),
        ],
      })),
    [visibleProjects],
  )

  return (
    <section
      aria-label="Projects Index"
      className="relative z-10 flex min-h-dvh w-full flex-col items-center justify-center bg-[#f4f4f4] py-28 text-[#0a0a0a] [overflow-x:clip] sm:py-36"
    >
      {/* Top Centered Brand Wordmark */}
      <div className="pointer-events-none absolute top-7 right-0 left-0 z-20 flex justify-center sm:top-8">
        <span className="font-['Instrument_Serif',Georgia,serif] text-xl uppercase tracking-[0.14em] text-[#0a0a0a] sm:text-2xl">
          {photographerName}
        </span>
      </div>

      {/* Category Filter Bar & Back Link */}
      <div className="mb-10 flex w-full max-w-5xl flex-wrap items-center justify-center gap-x-4 gap-y-2 px-6 sm:mb-12">
        <button
          type="button"
          onClick={() => {
            resetCursor()
            navigate('/#work')
          }}
          onMouseEnter={() => setCursor({ hover: true })}
          onMouseLeave={resetCursor}
          className="cursor-pointer font-['Inter',sans-serif] text-[11px] font-extrabold uppercase tracking-[0.06em] text-[#0a0a0a]/55 transition-colors duration-150 hover:text-[#0a0a0a] sm:text-xs"
        >
          ← Work
        </button>

        <span aria-hidden="true" className="text-[#0a0a0a]/25">
          /
        </span>

        {FILTER_TABS.map((tab) => {
          const isSelected = activeFilter === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                if (tab.id === 'all') {
                  setSearchParams({})
                } else {
                  setSearchParams({ category: tab.id })
                }
              }}
              onMouseEnter={() => setCursor({ hover: true })}
              onMouseLeave={resetCursor}
              className={`cursor-pointer px-2.5 py-1 font-['Inter',sans-serif] text-[11px] font-extrabold uppercase tracking-[0.04em] transition-colors duration-150 sm:text-xs ${
                isSelected
                  ? 'bg-[#0a0a0a] text-white'
                  : 'text-[#0a0a0a]/65 hover:bg-[#0a0a0a]/8 hover:text-[#0a0a0a]'
              }`}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* Dulcedo-Style Full-Width Stacked Project List */}
      <div className="w-full">
        <DulcedoShowcaseList
          key={activeFilter}
          items={listItems}
          titleSizeClass="text-[clamp(1.85rem,0.5rem+5.4vw,4.9rem)]"
          verticalPaddingClass="py-2.5 sm:py-3"
        />

        {/* Bottom Uppercase Studio Projects Summary */}
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2, ease: DULCEDO_EASE }}
          className="mx-auto mt-12 max-w-[36rem] px-6 sm:mt-14"
        >
          <p className="text-center font-['Inter',sans-serif] text-[11px] font-extrabold uppercase leading-[1.2] tracking-[-0.02em] text-[#0a0a0a] sm:text-xs">
            SELECTED COMMISSIONS & MONOGRAPHS BY {photographerName.toUpperCase()}® — HOVER A
            SERIES TO PREVIEW, CLICK TO OPEN THE WORKS STUDY.
          </p>
        </motion.div>
      </div>
    </section>
  )
}
