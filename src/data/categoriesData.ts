export interface CategoryPhoto {
  id: string
  src: string
  alt: string
  colors: [string, string, string, string, string, string]
}

export interface CategorySublink {
  label: string
  hint: string
  href: string
}

export interface PortfolioCategory {
  id: string
  title: string
  href: string
  count?: number
  description?: string
  sublinks?: CategorySublink[]
  photos: CategoryPhoto[]
}

export const PORTFOLIO_CATEGORIES: PortfolioCategory[] = [
  {
    id: 'art',
    title: 'Art',
    href: '/archives?rel=1',
    count: 9,
    description:
      'Jayathra® crafts fine-art studies shaped by monsoon light, quiet architecture, and tactile analog pigment.',
    sublinks: [
      { label: 'Gallery Light II', hint: 'Open frame', href: '/archives?rel=1' },
      { label: 'Flora Pigment Study', hint: 'Open frame', href: '/archives?rel=2' },
      { label: 'Monsoon Coast', hint: 'Open frame', href: '/archives?rel=3' },
    ],
    photos: [
      {
        id: 'art-1',
        src: 'https://images.unsplash.com/photo-1518998053901-5348d3961a04?auto=format&fit=crop&w=1000&q=85',
        alt: 'Minimalist gallery light and shadow composition',
        colors: ['#e6e1da', '#c4b8a6', '#8d7b68', '#5c5346', '#2e2923', '#a69888'],
      },
      {
        id: 'art-2',
        src: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=1000&q=85',
        alt: 'Painterly floral fine-art study with rich pigment tones',
        colors: ['#f2d7c4', '#d87a56', '#7b8c6f', '#3a4a3f', '#e8b365', '#212224'],
      },
      {
        id: 'art-3',
        src: 'https://images.unsplash.com/photo-1507608616759-54f48f0af0ee?auto=format&fit=crop&w=1000&q=85',
        alt: 'Atmospheric rain and diffused coastal blues',
        colors: ['#d4e2ea', '#89adc2', '#4c718c', '#294052', '#e8d8c3', '#6b7e8c'],
      },
    ],
  },
  {
    id: 'travel',
    title: 'Travel',
    href: '/archives?rel=5',
    count: 28,
    photos: [
      {
        id: 'travel-1',
        src: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1000&q=85',
        alt: 'Misty mountain valley at golden hour',
        colors: ['#f4cfa2', '#c88c5c', '#5e7866', '#2b4036', '#8aa3b0', '#3d332c'],
      },
      {
        id: 'travel-2',
        src: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1000&q=85',
        alt: 'Calm alpine lake reflection in deep emerald and sky blue',
        colors: ['#d7e6ed', '#84a9b8', '#446e68', '#223834', '#9e886e', '#1a2326'],
      },
      {
        id: 'travel-3',
        src: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1000&q=85',
        alt: 'Open desert highway bathed in warm afternoon sun',
        colors: ['#f0d6b3', '#d99b5b', '#a85f36', '#69402e', '#7b94a6', '#2b2421'],
      },
    ],
  },
  {
    id: 'fashion',
    title: 'Fashion',
    href: '/archives?rel=9',
    count: 20,
    photos: [
      {
        id: 'fashion-1',
        src: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1000&q=85',
        alt: 'Editorial fashion silhouette in warm studio light',
        colors: ['#f0dfd1', '#cfa588', '#965c42', '#52342a', '#241b18', '#b59c8d'],
      },
      {
        id: 'fashion-2',
        src: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1000&q=85',
        alt: 'Vibrant yellow editorial streetwear portrait',
        colors: ['#f5d24c', '#e0a92b', '#4d6f8c', '#263440', '#d9c5b2', '#1c1b18'],
      },
      {
        id: 'fashion-3',
        src: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1000&q=85',
        alt: 'Minimal tailored garments in soft neutral daylight',
        colors: ['#ebe6df', '#c7bfb5', '#9c8f82', '#6e6257', '#38322d', '#b89f86'],
      },
    ],
  },
  {
    id: 'portrait',
    title: 'Portrait',
    href: '/archives?rel=13',
    count: 19,
    photos: [
      {
        id: 'portrait-1',
        src: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1000&q=85',
        alt: 'Intimate close-up portrait in natural window light',
        colors: ['#edd3c4', '#c9937a', '#8c5a48', '#4d322b', '#1f1918', '#b0a69f'],
      },
      {
        id: 'portrait-2',
        src: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1000&q=85',
        alt: 'Candid environmental portrait with soft warm skin tones',
        colors: ['#e5d5c5', '#b8947b', '#756456', '#464f57', '#26292e', '#99a3a8'],
      },
      {
        id: 'portrait-3',
        src: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=1000&q=85',
        alt: 'Expressive studio portrait against muted charcoal backdrop',
        colors: ['#e8c6b5', '#b87d68', '#7d5245', '#4f4d52', '#232226', '#9e9793'],
      },
    ],
  },
  {
    id: 'still-life',
    title: 'Still-Life',
    href: '/archives?rel=17',
    count: 20,
    photos: [
      {
        id: 'still-1',
        src: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=1000&q=85',
        alt: 'Botanical still-life study in vivid yellow and spring greens',
        colors: ['#f7df4a', '#d9a426', '#7ba352', '#3c612a', '#e8d9c0', '#25331d'],
      },
      {
        id: 'still-2',
        src: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1000&q=85',
        alt: 'Ceramic and framed objects bathed in warm afternoon light',
        colors: ['#efe8df', '#d4bfb0', '#a6826c', '#695346', '#332924', '#8f9c92'],
      },
      {
        id: 'still-3',
        src: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1000&q=85',
        alt: 'Tabletop still-life with glass, espresso, and warm wood',
        colors: ['#e6d5c3', '#bf926b', '#875534', '#4d2c19', '#21150e', '#998b7f'],
      },
    ],
  },
]
