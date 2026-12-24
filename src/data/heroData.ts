export interface HeroPhoto {
  id: string
  src: string
  alt: string
  role: 'center' | 'left' | 'right'
}

export interface HeroContent {
  brandLabel: string
  displayWord: string
  navLinks: Array<{ label: string; href: string }>
  ctaLabel: string
  ctaHref: string
  helperLabel: string
  bio: string
  location: string
  scrollPrompt: string
  photos: HeroPhoto[]
}

export const HERO_CONTENT: HeroContent = {
  brandLabel: 'portfolio',
  displayWord: 'portfolio',
  navLinks: [
    { label: 'About,', href: '/about' },
    { label: 'Work,', href: '#work' },
    { label: 'Archives,', href: '/archives' },
    { label: 'Contact', href: 'mailto:hello@jayathra.studio' },
  ],
  ctaLabel: 'Talk to me',
  ctaHref: 'mailto:hello@jayathra.studio',
  helperLabel: "replay intro 'r'",
  bio: 'An independent Indian photographer capturing honest portraits, quiet atmosphere and visual stories that get remembered.',
  location: 'Based in Mumbai, India',
  scrollPrompt: 'Scroll to explore ↓',
  photos: [
    {
      id: 'hero-center',
      role: 'center',
      src: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1400&q=85',
      alt: 'Documentary photographer framing a candid moment in warm natural light',
    },
    {
      id: 'hero-left',
      role: 'left',
      src: 'https://images.unsplash.com/photo-1554048612-b6a482bc67e5?auto=format&fit=crop&w=700&q=85',
      alt: 'Behind-the-scenes portrait shoot with analog film camera',
    },
    {
      id: 'hero-right',
      role: 'right',
      src: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=700&q=85',
      alt: 'Editorial studio portrait on warm backdrop',
    },
  ],
}
