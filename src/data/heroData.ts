export interface ScatteredPlacement {
  dxVw: number
  dyVh: number
  scale: number
  rotate: number
  driftDxVw: number
  driftDyVh: number
  zoomDxVw: number
  zoomDyVh: number
  zoomScale: number
  enterDelay: number
}

export interface HeroPanelPhoto {
  id: string
  src: string
  alt: string
  title: string
  location: string
  archiveIndex: number
  role: 'center' | 'satellite'
  placement?: ScatteredPlacement
}

export interface HeroContent {
  brandLabel: string
  eyebrow: string
  headlineLines: [string, string]
  navLinks: Array<{ label: string; href: string }>
  ctaLabel: string
  ctaHref: string
  helperLabel: string
  bio: string
  location: string
  scrollPrompt: string
  photos: HeroPanelPhoto[]
}

export const HERO_CONTENT: HeroContent = {
  brandLabel: 'Jayathra',
  eyebrow: 'A MOMENT OF STILLNESS',
  headlineLines: ['LIGHT NEEDS', 'NO TRANSLATION.'],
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
  location: 'Mumbai, India',
  scrollPrompt: 'Scroll to explore ↓',
  photos: [
    {
      id: 'hero-panel-01',
      role: 'center',
      title: '35mm Frame Study',
      location: 'Mumbai',
      archiveIndex: 20,
      src: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1800&q=85',
      alt: 'Documentary photographer framing a candid moment in warm natural light',
    },
    {
      id: 'hero-panel-02',
      role: 'satellite',
      title: 'Window Study, Ananya',
      location: 'Bandra, Mumbai',
      archiveIndex: 13,
      src: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1600&q=85',
      alt: 'Intimate portrait illuminated by north window light',
      placement: {
        dxVw: -21,
        dyVh: -29,
        scale: 0.135,
        rotate: -4,
        driftDxVw: -22,
        driftDyVh: -37,
        zoomDxVw: -24,
        zoomDyVh: -43,
        zoomScale: 0.095,
        enterDelay: 0.04,
      },
    },
    {
      id: 'hero-panel-03',
      role: 'satellite',
      title: 'Studio Frame 04',
      location: 'Bengaluru',
      archiveIndex: 12,
      src: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1600&q=85',
      alt: 'Editorial studio portrait on warm terracotta backdrop',
      placement: {
        dxVw: -34,
        dyVh: -3,
        scale: 0.125,
        rotate: 5,
        driftDxVw: -35,
        driftDyVh: -12,
        zoomDxVw: -37,
        zoomDyVh: -23,
        zoomScale: 0.088,
        enterDelay: 0.08,
      },
    },
    {
      id: 'hero-panel-04',
      role: 'satellite',
      title: 'Sahyadri Mist',
      location: 'Mahabaleshwar',
      archiveIndex: 5,
      src: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1800&q=85',
      alt: 'Misty mountain ridge and valley glow at dawn',
      placement: {
        dxVw: -28,
        dyVh: 5,
        scale: 0.115,
        rotate: -6,
        driftDxVw: -30,
        driftDyVh: 13,
        zoomDxVw: -33,
        zoomDyVh: 22,
        zoomScale: 0.085,
        enterDelay: 0.12,
      },
    },
    {
      id: 'hero-panel-05',
      role: 'satellite',
      title: 'Ochre Drape',
      location: 'Jaipur',
      archiveIndex: 10,
      src: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1600&q=85',
      alt: 'Vibrant ochre editorial look framed in natural afternoon light',
      placement: {
        dxVw: -30,
        dyVh: 27,
        scale: 0.14,
        rotate: 4,
        driftDxVw: -32,
        driftDyVh: 36,
        zoomDxVw: -35,
        zoomDyVh: 43,
        zoomScale: 0.1,
        enterDelay: 0.16,
      },
    },
    {
      id: 'hero-panel-06',
      role: 'satellite',
      title: 'Crimson Silhouette',
      location: 'Mumbai',
      archiveIndex: 9,
      src: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1600&q=85',
      alt: 'Editorial fashion silhouette standing against crisp clear sky',
      placement: {
        dxVw: 16,
        dyVh: -22,
        scale: 0.12,
        rotate: 5,
        driftDxVw: 18,
        driftDyVh: -31,
        zoomDxVw: 21,
        zoomDyVh: -41,
        zoomScale: 0.09,
        enterDelay: 0.2,
      },
    },
    {
      id: 'hero-panel-07',
      role: 'satellite',
      title: 'Gallery Light II',
      location: 'Mumbai',
      archiveIndex: 1,
      src: 'https://images.unsplash.com/photo-1518998053901-5348d3961a04?auto=format&fit=crop&w=1600&q=85',
      alt: 'Minimalist gallery wall with warm sunlit geometric shadows',
      placement: {
        dxVw: 35,
        dyVh: -30,
        scale: 0.13,
        rotate: -4,
        driftDxVw: 36,
        driftDyVh: -38,
        zoomDxVw: 39,
        zoomDyVh: -45,
        zoomScale: 0.095,
        enterDelay: 0.24,
      },
    },
    {
      id: 'hero-panel-08',
      role: 'satellite',
      title: 'Kabir in Afternoon',
      location: 'Kolkata',
      archiveIndex: 14,
      src: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1600&q=85',
      alt: 'Unposed portrait capturing quiet expression in soft warm shadow',
      placement: {
        dxVw: 26,
        dyVh: -2,
        scale: 0.14,
        rotate: 5,
        driftDxVw: 28,
        driftDyVh: -11,
        zoomDxVw: 32,
        zoomDyVh: -19,
        zoomScale: 0.1,
        enterDelay: 0.28,
      },
    },
    {
      id: 'hero-panel-09',
      role: 'satellite',
      title: 'Analog Field Note',
      location: 'Darkroom, Mumbai',
      archiveIndex: 20,
      src: 'https://images.unsplash.com/photo-1554048612-b6a482bc67e5?auto=format&fit=crop&w=1600&q=85',
      alt: 'Behind-the-scenes portrait shoot with analog film camera',
      placement: {
        dxVw: 36,
        dyVh: 7,
        scale: 0.11,
        rotate: -6,
        driftDxVw: 38,
        driftDyVh: 16,
        zoomDxVw: 41,
        zoomDyVh: 25,
        zoomScale: 0.085,
        enterDelay: 0.32,
      },
    },
    {
      id: 'hero-panel-10',
      role: 'satellite',
      title: 'Highland Reflection',
      location: 'Ladakh',
      archiveIndex: 6,
      src: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1800&q=85',
      alt: 'Still emerald mountain lake reflecting morning sky',
      placement: {
        dxVw: 21,
        dyVh: 28,
        scale: 0.13,
        rotate: 4,
        driftDxVw: 23,
        driftDyVh: 37,
        zoomDxVw: 26,
        zoomDyVh: 44,
        zoomScale: 0.095,
        enterDelay: 0.36,
      },
    },
  ],
}
