export type ProjectCategoryId = 'art' | 'travel' | 'fashion' | 'portrait' | 'still-life'

export type ProjectMediaSection =
  | {
      kind: 'image'
      id: string
      src: string
      alt: string
    }
  | {
      kind: 'panorama'
      id: string
      src: string
      alt: string
    }
  | {
      kind: 'double'
      id: string
      align: 'left' | 'right'
      left: { src: string; alt: string }
      right: { src: string; alt: string }
    }
  | {
      kind: 'text'
      id: string
      align: 'left' | 'right'
      title: string
      content: string
    }

export interface PortfolioProject {
  slug: string
  index: number
  title: string
  categoryId: ProjectCategoryId
  categoryLabel: string
  client: string
  year: string
  location: string
  roles: string[]
  focusRel: number
  summary: string
  previewSrc: string
  previewAlt: string
  sections: ProjectMediaSection[]
}

export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    slug: 'monsoon-chronicles',
    index: 1,
    title: 'Monsoon Chronicles',
    categoryId: 'art',
    categoryLabel: 'Art',
    client: 'Jehangir Art Gallery',
    year: '2025',
    location: 'Mumbai & Alibaug',
    roles: ['Photography', 'Direction'],
    focusRel: 1,
    summary:
      'An analog fine-art series examining diffused coastal light, rain-washed architecture, and painterly tonal restraint along the Konkan coast.',
    previewSrc:
      'https://images.unsplash.com/photo-1518998053901-5348d3961a04?auto=format&fit=crop&w=900&q=85',
    previewAlt: 'Minimalist sunlit gallery interior shadows',
    sections: [
      {
        kind: 'image',
        id: 'mc-1',
        src: 'https://images.unsplash.com/photo-1518998053901-5348d3961a04?auto=format&fit=crop&w=1800&q=88',
        alt: 'Minimalist gallery wall with sunlit architectural shadows',
      },
      {
        kind: 'double',
        id: 'mc-2',
        align: 'left',
        left: {
          src: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=1100&q=86',
          alt: 'Painterly floral fine-art study with deep ochre tones',
        },
        right: {
          src: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1100&q=86',
          alt: 'Sunlit open window with sheer linen curtains moving in breeze',
        },
      },
      {
        kind: 'image',
        id: 'mc-3',
        src: 'https://images.unsplash.com/photo-1507608616759-54f48f0af0ee?auto=format&fit=crop&w=1800&q=88',
        alt: 'Diffused coastal horizon and rain-washed umbrellas at dusk',
      },
      {
        kind: 'text',
        id: 'mc-4',
        align: 'right',
        title: 'Medium Format Process',
        content:
          'Shot on 120 film across six weeks of July monsoon squalls between Fort galleries and quiet timber verandas overlooking the harbour.',
      },
      {
        kind: 'panorama',
        id: 'mc-5',
        src: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1800&q=88',
        alt: 'Misty mountain ridge and valley glow at dawn',
      },
      {
        kind: 'double',
        id: 'mc-6',
        align: 'right',
        left: {
          src: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1100&q=86',
          alt: 'Handcrafted ceramics and frames resting under late afternoon glare',
        },
        right: {
          src: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1100&q=86',
          alt: 'Sun-bleached road stretching across open plateau',
        },
      },
      {
        kind: 'image',
        id: 'mc-7',
        src: 'https://images.unsplash.com/photo-1452780212940-6f5c0d14d848?auto=format&fit=crop&w=1800&q=88',
        alt: 'Analog 35mm camera and contact frames on quiet worktable',
      },
      {
        kind: 'image',
        id: 'mc-8',
        src: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1800&q=88',
        alt: 'Soft pastel twilight breaking gently over quiet ocean tide',
      },
    ],
  },
  {
    slug: 'deccan-ochre',
    index: 2,
    title: 'Deccan Ochre',
    categoryId: 'fashion',
    categoryLabel: 'Fashion',
    client: 'Raw Mango Campaign',
    year: '2025',
    location: 'Jaipur',
    roles: ['Photography', 'Casting'],
    focusRel: 10,
    summary:
      'Editorial movement and handwoven textile draped against sandstone courtyards under harsh late-afternoon Rajasthan sun.',
    previewSrc:
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=85',
    previewAlt: 'Vibrant ochre editorial look framed in afternoon light',
    sections: [
      {
        kind: 'image',
        id: 'do-1',
        src: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1800&q=88',
        alt: 'Tailored neutral garments hung cleanly in daylight studio',
      },
      {
        kind: 'double',
        id: 'do-2',
        align: 'left',
        left: {
          src: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1100&q=86',
          alt: 'Vibrant ochre editorial look framed in natural afternoon light',
        },
        right: {
          src: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1100&q=86',
          alt: 'Editorial fashion figure standing outdoors against clear sky',
        },
      },
      {
        kind: 'text',
        id: 'do-3',
        align: 'left',
        title: 'Daylight Choreography',
        content:
          'No artificial strobes were rigged on set; raw bounce off lime-washed palace walls preserved every weave highlight and pigment shift.',
      },
      {
        kind: 'image',
        id: 'do-4',
        src: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1800&q=88',
        alt: 'On-set 35mm behind-the-scenes frame in warm golden light',
      },
      {
        kind: 'double',
        id: 'do-5',
        align: 'right',
        left: {
          src: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1100&q=86',
          alt: 'Editorial studio study on warm burnt-terracotta backdrop',
        },
        right: {
          src: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1100&q=86',
          alt: 'Close beauty portrait illuminated by north courtyard light',
        },
      },
      {
        kind: 'panorama',
        id: 'do-6',
        src: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1800&q=88',
        alt: 'Morning preparation table with ceramic cup and shadow',
      },
      {
        kind: 'image',
        id: 'do-7',
        src: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=1800&q=88',
        alt: 'Marigold pigment palette reference in spring sun',
      },
      {
        kind: 'image',
        id: 'do-8',
        src: 'https://images.unsplash.com/photo-1518998053901-5348d3961a04?auto=format&fit=crop&w=1800&q=88',
        alt: 'Minimalist exhibition architecture study',
      },
    ],
  },
  {
    slug: 'sahyadri-drift',
    index: 3,
    title: 'Sahyadri Drift',
    categoryId: 'travel',
    categoryLabel: 'Travel',
    client: 'Conde Nast Traveller',
    year: '2025',
    location: 'Western Ghats & Ladakh',
    roles: ['Photography', 'Essay'],
    focusRel: 5,
    summary:
      'High-altitude roads, stillness across glacial valleys, and first light breaking across empty mountain passes.',
    previewSrc:
      'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=85',
    previewAlt: 'Open mountain highway bathed in warm afternoon sun',
    sections: [
      {
        kind: 'image',
        id: 'sd-1',
        src: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1800&q=88',
        alt: 'Misty mountain ridge and valley glow at dawn',
      },
      {
        kind: 'panorama',
        id: 'sd-2',
        src: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1800&q=88',
        alt: 'Still emerald mountain lake reflecting morning sky',
      },
      {
        kind: 'double',
        id: 'sd-3',
        align: 'left',
        left: {
          src: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1100&q=86',
          alt: 'Sun-bleached highway stretching across arid open plateau',
        },
        right: {
          src: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=1100&q=86',
          alt: 'Photographer framing mountain horizon in monochrome',
        },
      },
      {
        kind: 'text',
        id: 'sd-4',
        align: 'right',
        title: 'Fourteen Days at Elevation',
        content:
          'Travelling by local bus from Pune ridges to high-altitude lakes, documenting dawn fog before tourist traffic arrived.',
      },
      {
        kind: 'image',
        id: 'sd-5',
        src: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1800&q=88',
        alt: 'Soft pastel twilight breaking gently over open water',
      },
      {
        kind: 'double',
        id: 'sd-6',
        align: 'right',
        left: {
          src: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1100&q=86',
          alt: 'Environmental travel portrait in soft shadow',
        },
        right: {
          src: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=1100&q=86',
          alt: 'Monochrome portrait on high mountain pass',
        },
      },
      {
        kind: 'image',
        id: 'sd-7',
        src: 'https://images.unsplash.com/photo-1507608616759-54f48f0af0ee?auto=format&fit=crop&w=1800&q=88',
        alt: 'Diffused overcast light across coastal valley',
      },
      {
        kind: 'image',
        id: 'sd-8',
        src: 'https://images.unsplash.com/photo-1452780212940-6f5c0d14d848?auto=format&fit=crop&w=1800&q=88',
        alt: 'Field camera notes and exposed film rolls',
      },
    ],
  },
  {
    slug: 'malabar-horizon',
    index: 4,
    title: 'Malabar Horizon',
    categoryId: 'art',
    categoryLabel: 'Art',
    client: 'Kochi-Muziris Biennale',
    year: '2024',
    location: 'Fort Kochi & Varkala',
    roles: ['Exhibition', 'Print'],
    focusRel: 8,
    summary:
      'Coastal quietude and painterly color-field frames captured along tidal cliffs and centuries-old harbour walls.',
    previewSrc:
      'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=900&q=85',
    previewAlt: 'Fine art pigment composition with muted olive and ochre',
    sections: [
      {
        kind: 'image',
        id: 'mh-1',
        src: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1800&q=88',
        alt: 'Soft pastel twilight breaking gently over quiet ocean tide',
      },
      {
        kind: 'double',
        id: 'mh-2',
        align: 'left',
        left: {
          src: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=1100&q=86',
          alt: 'Painterly floral fine-art study with rich pigment tones',
        },
        right: {
          src: 'https://images.unsplash.com/photo-1518998053901-5348d3961a04?auto=format&fit=crop&w=1100&q=86',
          alt: 'Minimalist gallery wall with warm sunlit geometric shadows',
        },
      },
      {
        kind: 'panorama',
        id: 'mh-3',
        src: 'https://images.unsplash.com/photo-1507608616759-54f48f0af0ee?auto=format&fit=crop&w=1800&q=88',
        alt: 'Atmospheric rain and diffused coastal blues',
      },
      {
        kind: 'text',
        id: 'mh-4',
        align: 'left',
        title: 'Archival Cotton Prints',
        content:
          'Hand-printed on 310gsm Hahnemuhle photo rag in Kochi for the winter pavilion retrospective.',
      },
      {
        kind: 'double',
        id: 'mh-5',
        align: 'right',
        left: {
          src: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1100&q=86',
          alt: 'Sunlit open window with sheer linen curtains moving in breeze',
        },
        right: {
          src: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1100&q=86',
          alt: 'Ceramic vessels and framed shadows in late afternoon glare',
        },
      },
      {
        kind: 'image',
        id: 'mh-6',
        src: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1800&q=88',
        alt: 'Calm reflective water study at sunrise',
      },
      {
        kind: 'image',
        id: 'mh-7',
        src: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=1800&q=88',
        alt: 'Botanical yellow and spring green field study',
      },
    ],
  },
  {
    slug: 'bombay-north-light',
    index: 5,
    title: 'Bombay North Light',
    categoryId: 'portrait',
    categoryLabel: 'Portrait',
    client: 'Vogue India Feature',
    year: '2024',
    location: 'Bandra, Mumbai',
    roles: ['Portraiture', 'Casting'],
    focusRel: 13,
    summary:
      'Unposed medium-format character portraits photographed inside modest apartments illuminated solely by tall north-facing windows.',
    previewSrc:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=900&q=85',
    previewAlt: 'Intimate medium-format window portrait',
    sections: [
      {
        kind: 'image',
        id: 'bn-1',
        src: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=1800&q=88',
        alt: 'Close tonal portrait highlighting skin texture and natural gaze',
      },
      {
        kind: 'double',
        id: 'bn-2',
        align: 'left',
        left: {
          src: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1100&q=86',
          alt: 'Intimate close-up portrait illuminated by north window light',
        },
        right: {
          src: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1100&q=86',
          alt: 'Unposed portrait capturing quiet expression in soft warm shadow',
        },
      },
      {
        kind: 'text',
        id: 'bn-3',
        align: 'right',
        title: 'Zero Artificial Light',
        content:
          'Every sitting took place between 8 AM and 11 AM using a Mamiya RB67, allowing subjects to settle into natural silence.',
      },
      {
        kind: 'panorama',
        id: 'bn-4',
        src: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1800&q=88',
        alt: 'Behind the lens preparation in Bandra studio',
      },
      {
        kind: 'double',
        id: 'bn-5',
        align: 'right',
        left: {
          src: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=1100&q=86',
          alt: 'Expressive studio portrait against muted charcoal backdrop',
        },
        right: {
          src: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1100&q=86',
          alt: 'Warm editorial portrait study',
        },
      },
      {
        kind: 'image',
        id: 'bn-6',
        src: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=1800&q=88',
        alt: 'Monochrome portrait capturing quiet composure',
      },
      {
        kind: 'image',
        id: 'bn-7',
        src: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1800&q=88',
        alt: 'Apartment window diffusion with sheer curtains',
      },
    ],
  },
  {
    slug: 'quiet-vessels',
    index: 6,
    title: 'Quiet Vessels',
    categoryId: 'still-life',
    categoryLabel: 'Still-Life',
    client: 'Nicobar Object Journal',
    year: '2024',
    location: 'Pondicherry',
    roles: ['Still-Life', 'Set Styling'],
    focusRel: 18,
    summary:
      'Tactile objects, stoneware, botanical clippings, and morning espresso captured in unhurried tabletop studies.',
    previewSrc:
      'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=900&q=85',
    previewAlt: 'Handcrafted ceramics and frames in warm afternoon light',
    sections: [
      {
        kind: 'image',
        id: 'qv-1',
        src: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1800&q=88',
        alt: 'Morning glass and dark roast study on weathered teak table',
      },
      {
        kind: 'double',
        id: 'qv-2',
        align: 'left',
        left: {
          src: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1100&q=86',
          alt: 'Handcrafted ceramics and frames resting under late afternoon glare',
        },
        right: {
          src: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=1100&q=86',
          alt: 'Botanical color study with warm ochre tones',
        },
      },
      {
        kind: 'panorama',
        id: 'qv-3',
        src: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=1800&q=88',
        alt: 'Botanical study in vivid yellow petals and deep spring greens',
      },
      {
        kind: 'text',
        id: 'qv-4',
        align: 'left',
        title: 'Raw Plaster & Clay',
        content:
          'Collaborating directly with Pondicherry wheel potters to photograph glazed vessels while kiln heat still lingered in the courtyard.',
      },
      {
        kind: 'double',
        id: 'qv-5',
        align: 'right',
        left: {
          src: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1100&q=86',
          alt: 'Linen textiles in soft morning light',
        },
        right: {
          src: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1100&q=86',
          alt: 'Soft window light across wooden frame',
        },
      },
      {
        kind: 'image',
        id: 'qv-6',
        src: 'https://images.unsplash.com/photo-1452780212940-6f5c0d14d848?auto=format&fit=crop&w=1800&q=88',
        alt: 'Analog rangefinder camera and contact sheet study',
      },
      {
        kind: 'image',
        id: 'qv-7',
        src: 'https://images.unsplash.com/photo-1518998053901-5348d3961a04?auto=format&fit=crop&w=1800&q=88',
        alt: 'Minimalist wall composition with afternoon light',
      },
    ],
  },
  {
    slug: 'darkroom-studies',
    index: 7,
    title: 'Darkroom Studies',
    categoryId: 'art',
    categoryLabel: 'Art',
    client: 'Tasveer Monograph',
    year: '2023',
    location: 'Bengaluru',
    roles: ['Silver Print', 'Editing'],
    focusRel: 20,
    summary:
      'Behind-the-scenes archival contact sheets, mechanical rangefinders, and early experimental silver gelatin test strips.',
    previewSrc:
      'https://images.unsplash.com/photo-1452780212940-6f5c0d14d848?auto=format&fit=crop&w=900&q=85',
    previewAlt: 'Analog 35mm camera and contact sheets on workbench',
    sections: [
      {
        kind: 'image',
        id: 'ds-1',
        src: 'https://images.unsplash.com/photo-1452780212940-6f5c0d14d848?auto=format&fit=crop&w=1800&q=88',
        alt: 'Analog 35mm camera and contact frames on quiet worktable',
      },
      {
        kind: 'double',
        id: 'ds-2',
        align: 'left',
        left: {
          src: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=1100&q=86',
          alt: 'Photographer framing monochrome test roll outdoors',
        },
        right: {
          src: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=1100&q=86',
          alt: 'Silver gelatin portrait test print',
        },
      },
      {
        kind: 'panorama',
        id: 'ds-3',
        src: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1800&q=88',
        alt: 'Camera study under warm darkroom safelight',
      },
      {
        kind: 'text',
        id: 'ds-4',
        align: 'right',
        title: 'Fiber Base Contact Sheets',
        content:
          'Split-grade selenium toned prints produced in Bengaluru as a limited-run monograph accompanying the touring archive.',
      },
      {
        kind: 'double',
        id: 'ds-5',
        align: 'right',
        left: {
          src: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1100&q=86',
          alt: 'Highlight latitude test on Ilford HP5',
        },
        right: {
          src: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=1100&q=86',
          alt: 'Studio tungsten contrast portrait',
        },
      },
      {
        kind: 'image',
        id: 'ds-6',
        src: 'https://images.unsplash.com/photo-1507608616759-54f48f0af0ee?auto=format&fit=crop&w=1800&q=88',
        alt: 'Diffused coastal study print',
      },
      {
        kind: 'image',
        id: 'ds-7',
        src: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1800&q=88',
        alt: 'Open plateau horizon contact frame',
      },
    ],
  },
]

export function getProjectBySlug(slug?: string): PortfolioProject {
  if (!slug) return PORTFOLIO_PROJECTS[0]
  return PORTFOLIO_PROJECTS.find((p) => p.slug === slug) ?? PORTFOLIO_PROJECTS[0]
}
