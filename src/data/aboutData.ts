export interface AboutContent {
  brandMark: string
  stampText: string
  headline: string
  mission: string
  paragraphs: string[]
  quote: string
  quoteAuthor: string
  locationFooter: string
  smallPortrait: {
    src: string
    alt: string
  }
  mainPortrait: {
    src: string
    alt: string
  }
  socialLinks: Array<{ label: string; href: string }>
}

export const ABOUT_CONTENT: AboutContent = {
  brandMark: 'JAYATHRA',
  stampText: "IT'S JAYATHRA'S TIME",
  headline:
    'Jayathra is the name, an independent photographer & visual storyteller from India. Based in Mumbai and travelling wherever the light leads.',
  mission:
    'My mission is to craft honest portraiture and editorial imagery across India, offering every subject quiet attention and an unforgettable visual experience.',
  paragraphs: [
    'I want to share something with you. People often ask me when they look at my frames: "What drew you behind the lens?" Growing up in India, family gatherings, monsoon evenings, and festival mornings were always captured on my father’s old film camera. Whenever I flipped through those albums, I found myself studying how light fell across a courtyard and how an unguarded glance held more truth than a posed smile.',
    'By my late teens, I was borrowing every camera I could get my hands on. Eventually, I saved up from small local assignments to buy my first full-frame body and a 50mm prime lens. Travelling by overnight trains—from the coastal haze of Mumbai to the quiet stone ghats of Varanasi and the workshops of Jaipur—taught me that skill in photography comes from patience, presence, and respect for the people in front of you.',
  ],
  quote:
    '“To photograph is to hold one’s breath, when all faculties converge to capture fleeting reality.”',
  quoteAuthor: '— Henri Cartier-Bresson',
  locationFooter: 'Mumbai, India',
  smallPortrait: {
    src: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=700&q=85',
    alt: 'Jayathra framing a shot outdoors in monochrome',
  },
  mainPortrait: {
    src: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=1200&q=85',
    alt: 'Monochrome portrait of Indian photographer Jayathra',
  },
  socialLinks: [
    { label: 'Email', href: 'mailto:hello@jayathra.studio' },
    { label: 'Instagram', href: 'https://instagram.com' },
    { label: 'Behance', href: 'https://behance.net' },
    { label: 'Journal', href: '/#work' },
  ],
}
