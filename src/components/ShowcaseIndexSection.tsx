import { PORTFOLIO_CATEGORIES, type PortfolioCategory } from '../data/categoriesData'
import { DulcedoShowcaseList, type DulcedoListItem } from './DulcedoShowcaseList'

interface ShowcaseIndexSectionProps {
  photographerName?: string
  categories?: PortfolioCategory[]
}

export function ShowcaseIndexSection({
  photographerName = 'Jayathra',
  categories = PORTFOLIO_CATEGORIES,
}: ShowcaseIndexSectionProps) {
  const listItems: DulcedoListItem[] = categories
    .filter((cat) => cat.id !== 'about')
    .map((cat) => ({
      id: cat.id,
      title: cat.title,
      href: cat.href,
      superscript: cat.id === 'art' ? '(+)' : undefined,
      photos: cat.photos.map((photo) => ({
        id: photo.id,
        src: photo.src,
        alt: photo.alt,
      })),
    }))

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
        <DulcedoShowcaseList items={listItems} />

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
