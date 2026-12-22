export interface FounderProfile {
  id: string;
  index: string;
  name: string;
  role: string;
  location: string;
  bio: string;
  skills: string[];
  photoNote: string;
  image: string;
  imageAlt: string;
}

export interface DoorItem {
  id: string;
  index: string;
  label: string;
  room: string;
  summary: string;
  previewHeading: string;
  tagline: string;
  highlights: string[];
  target: 'about' | 'services' | 'work' | 'process' | 'contact';
  surface: string;
  interiorGlow: string;
}

export interface StatItem {
  value: string;
  label: string;
  detail: string;
}

export type ServiceCategory =
  | 'Website Design & Development'
  | 'Video Editing'
  | 'Graphic Design'
  | 'Social Media Creatives'
  | 'Brand Identity Design'
  | 'Digital Content Creation';

export interface ServiceItem {
  id: string;
  index: string;
  title: ServiceCategory;
  shortLabel: string;
  offerings: string[];
  description: string;
  timelineNote: string;
  toolsNote: string;
  glyph: 'layout' | 'film' | 'pen' | 'grid' | 'brand' | 'spark';
}

export interface ProjectSlotItem {
  id: string;
  index: string;
  title: string;
  category: ServiceCategory;
  clientLabel: string;
  yearLabel: string;
  summary: string;
  fieldsReady: string[];
}

export interface ProcessStep {
  index: string;
  title: string;
  summary: string;
  deliverableHint: string;
}

export const BRAND = {
  name: 'CutCodeCreate.pk',
  tagline: 'We Design. We Create. We Make It Happen.',
  intro:
    'We turn ideas into impactful digital experiences through creative design, modern websites, and engaging digital content.',
  availability: "Open for New Projects — Let's Build Something Amazing.",
  location: 'Islamabad, Pakistan',
  email: 'hassanxfury@gmail.com',
  emailUrl: 'mailto:hassanxfury@gmail.com',
  whatsappDisplay: '+92 312 7438561',
  whatsappUrl: 'https://wa.me/923127438561',
  instagramHandle: 'CutCodeCreate.pk',
  instagramUrl: 'https://www.instagram.com/cutcodecreate.pk/',
};

export const FOUNDERS: FounderProfile[] = [
  {
    id: 'zaviyaar',
    index: '01',
    name: 'Zaviyaar Bin Yaser',
    role: 'Graphic Designer & Video Editor',
    location: 'Islamabad, Pakistan',
    bio: 'A creative visual designer specializing in graphic design, poster creation, video editing, and engaging digital content. Focused on transforming ideas into visually appealing designs and compelling video experiences.',
    skills: [
      'Graphic Design',
      'Poster Design',
      'Video Editing',
      'Social Media Creatives',
      'Visual Content Creation',
      'Promotional Video Editing',
    ],
    photoNote: 'Hover or touch to reveal color',
    image: '/assets/portraits/zaviyaar_portrait.jpg?v=2',
    imageAlt: 'Portrait of Zaviyaar Bin Yaser in side profile wearing a black turtleneck and charcoal wool overcoat',
  },
  {
    id: 'hassan',
    index: '02',
    name: 'Hassan Ali',
    role: 'Website Designer & Web Developer',
    location: 'Islamabad, Pakistan',
    bio: 'A website design and development specialist focused on creating modern, responsive, and user-friendly websites. Skilled in turning ideas into functional digital experiences, with a focus on layout, performance, and overall user experience.',
    skills: [
      'Website Design',
      'Website Development',
      'Responsive Web Design',
      'UI/UX Design',
      'Frontend Development',
      'Website Optimization',
    ],
    photoNote: 'Hover or touch to reveal color',
    image: '/assets/portraits/hassan_portrait.jpg?v=2',
    imageAlt: 'Portrait of Hassan Ali in a light-grey suit jacket holding a smartphone',
  },
];

export const DOOR_ITEMS: DoorItem[] = [
  {
    id: 'door-team',
    index: '01',
    label: 'The Team',
    room: 'Studio',
    summary: 'Our team members, profiles & skills',
    previewHeading: 'Meet the Duo',
    tagline: 'Two specialists uniting visual design, video, and modern web development.',
    highlights: [
      'Zaviyaar Bin Yaser — Graphic Designer & Video Editor',
      'Hassan Ali — Website Designer & Web Developer',
      'Based in Islamabad, Pakistan serving digital brands',
      'Core creative, UI/UX, and frontend skill breakdowns',
      'Reserved space for verified milestones & experience',
    ],
    target: 'about',
    surface: '#23344D',
    interiorGlow: '#A4552C',
  },
  {
    id: 'door-services',
    index: '02',
    label: 'Services',
    room: 'Craft',
    summary: 'All the services we offer',
    previewHeading: 'What We Craft',
    tagline: 'Six focused creative disciplines built for modern digital presence.',
    highlights: [
      'Website Design & Development (responsive & fast)',
      'Video Editing for Reels, promos & social media',
      'Graphic Design, posters & campaign visuals',
      'Social Media Creatives & Brand Identity Design',
      'Digital Content Creation tailored to your audience',
    ],
    target: 'services',
    surface: '#4C3A45',
    interiorGlow: '#B86A42',
  },
  {
    id: 'door-work',
    index: '03',
    label: 'Projects',
    room: 'Archive',
    summary: 'Our portfolio & completed work',
    previewHeading: 'Selected Work',
    tagline: 'A curated showcase structured across every creative category we offer.',
    highlights: [
      'Filterable slots across web, video, design & branding',
      'Interactive case-study viewer with full breakdowns',
      'Dedicated space for live links & visual screenshots',
      'Clear summaries covering scope, role & outcomes',
      'Kept strictly authentic—real projects added as finalized',
    ],
    target: 'work',
    surface: '#6E7B64',
    interiorGlow: '#3D4835',
  },
  {
    id: 'door-hire',
    index: '04',
    label: 'Hire Us',
    room: 'Desk',
    summary: 'Interactive project inquiry form',
    previewHeading: 'Start a Project',
    tagline: 'Open for new projects — share your idea and scope in under a minute.',
    highlights: [
      'Select from all 6 creative & web service categories',
      'Choose a scope tier or enter your Custom Budget',
      'Share goals, timelines, and visual direction notes',
      'Direct Instagram handle link (@CutCodeCreate.pk)',
      'Quick interactive modal or full on-page inquiry form',
    ],
    target: 'contact',
    surface: '#9B4E2A',
    interiorGlow: '#6E351A',
  },
];

export const STATS: StatItem[] = [
  {
    value: 'TBD',
    label: 'Projects Completed',
    detail: 'Verified count coming soon',
  },
  {
    value: 'TBD',
    label: 'Happy Clients',
    detail: 'Verified count coming soon',
  },
  {
    value: '06',
    label: 'Creative Services',
    detail: 'Design, video, branding & web',
  },
  {
    value: 'TBD',
    label: 'Avg. Response Time',
    detail: 'Final figure coming soon',
  },
];

export const SERVICES: ServiceItem[] = [
  {
    id: 'service-web',
    index: '01',
    title: 'Website Design & Development',
    shortLabel: 'Websites',
    description:
      'Modern, responsive, fast-loading websites crafted to communicate clearly and convert visitors across every screen size.',
    offerings: [
      'Modern website design',
      'Responsive development',
      'Landing pages',
      'Business websites',
      'Portfolio websites',
    ],
    timelineNote: 'Finalized based on project scope',
    toolsNote: 'Custom modern stack & responsive UI tools',
    glyph: 'layout',
  },
  {
    id: 'service-video',
    index: '02',
    title: 'Video Editing',
    shortLabel: 'Video',
    description:
      'Sharp pacing, visual storytelling, and engaging edits built to hold attention across social platforms and promotional campaigns.',
    offerings: [
      'Instagram Reels',
      'Promotional videos',
      'Social media videos',
      'Creative video editing',
    ],
    timelineNote: 'Finalized based on length & edit style',
    toolsNote: 'Finalized per video deliverable',
    glyph: 'film',
  },
  {
    id: 'service-graphic',
    index: '03',
    title: 'Graphic Design',
    shortLabel: 'Graphics',
    description:
      'Bold posters, campaign graphics, and high-impact digital creatives tailored to stand out in feeds and print.',
    offerings: [
      'Posters',
      'Social media posts',
      'Promotional graphics',
      'Digital creatives',
    ],
    timelineNote: 'Finalized based on asset count',
    toolsNote: 'Finalized per creative format',
    glyph: 'pen',
  },
  {
    id: 'service-social',
    index: '04',
    title: 'Social Media Creatives',
    shortLabel: 'Social',
    description:
      'Cohesive post series, story systems, and reels graphics engineered to elevate consistency and audience engagement.',
    offerings: [
      'Instagram posts',
      'Stories',
      'Reels graphics',
      'Marketing creatives',
    ],
    timelineNote: 'One-off packs or monthly plans',
    toolsNote: 'Finalized per campaign platform',
    glyph: 'grid',
  },
  {
    id: 'service-brand',
    index: '05',
    title: 'Brand Identity Design',
    shortLabel: 'Branding',
    description:
      'Memorable logos, visual direction, and consistent brand graphics that give businesses a clear, recognizable identity.',
    offerings: [
      'Logo design',
      'Visual identity',
      'Brand graphics',
      'Consistent branding',
    ],
    timelineNote: 'Finalized based on brand package',
    toolsNote: 'Finalized per identity kit',
    glyph: 'brand',
  },
  {
    id: 'service-content',
    index: '06',
    title: 'Digital Content Creation',
    shortLabel: 'Content',
    description:
      'End-to-end visual storytelling combining graphic design, motion, and promotional assets for modern digital marketing.',
    offerings: [
      'Creative digital content',
      'Promotional content',
      'Visual storytelling',
      'Digital marketing assets',
    ],
    timelineNote: 'Finalized based on content calendar',
    toolsNote: 'Finalized per content format',
    glyph: 'spark',
  },
];

export const PROJECT_FILTERS: Array<'All' | ServiceCategory> = [
  'All',
  'Website Design & Development',
  'Video Editing',
  'Graphic Design',
  'Social Media Creatives',
];

export const PROJECT_SLOTS: ProjectSlotItem[] = [
  {
    id: 'slot-web',
    index: '01',
    title: 'Featured Website Case Study',
    category: 'Website Design & Development',
    clientLabel: 'Client details coming soon',
    yearLabel: 'TBD',
    summary:
      'Reserved showcase space for a live website build including responsive previews, role breakdown, deliverables, and outcome notes.',
    fieldsReady: [
      'Project Title & Client Name',
      'Year & Live Project Link',
      'Short Summary & What We Did',
      'Results / Outcome & Deliverables',
      'Desktop & Mobile Screenshots',
    ],
  },
  {
    id: 'slot-video',
    index: '02',
    title: 'Promotional Video & Reels Edit',
    category: 'Video Editing',
    clientLabel: 'Client details coming soon',
    yearLabel: 'TBD',
    summary:
      'Reserved showcase space for short-form reels, promo edits, visual pacing highlights, and final delivery frames.',
    fieldsReady: [
      'Project Title & Client Name',
      'Year & Reel / Video Link',
      'Creative Direction & Editing Scope',
      'Campaign Outcome & Deliverables',
      'Preview Frames / Thumbnails',
    ],
  },
  {
    id: 'slot-graphic',
    index: '03',
    title: 'Poster & Promotional Graphic Series',
    category: 'Graphic Design',
    clientLabel: 'Client details coming soon',
    yearLabel: 'TBD',
    summary:
      'Reserved showcase space for poster art, campaign graphics, and high-resolution digital visual previews.',
    fieldsReady: [
      'Project Title & Client Name',
      'Year & Category Details',
      'Design Concept & What We Did',
      'Results / Deliverables List',
      'High-Resolution Poster Artwork',
    ],
  },
  {
    id: 'slot-social',
    index: '04',
    title: 'Social Media Creative Campaign',
    category: 'Social Media Creatives',
    clientLabel: 'Client details coming soon',
    yearLabel: 'TBD',
    summary:
      'Reserved showcase space for Instagram post grids, story templates, reels covers, and marketing creative suites.',
    fieldsReady: [
      'Project Title & Brand Handle',
      'Year & Live Post / Campaign Link',
      'Creative System & Deliverables',
      'Engagement Outcome (when ready)',
      'Carousel & Story Previews',
    ],
  },
  {
    id: 'slot-brand',
    index: '05',
    title: 'Visual Identity & Logo System',
    category: 'Brand Identity Design',
    clientLabel: 'Client details coming soon',
    yearLabel: 'TBD',
    summary:
      'Reserved showcase space for brand marks, typography, color direction, and cohesive digital identity applications.',
    fieldsReady: [
      'Brand Name & Client Overview',
      'Year & Category',
      'Identity Concept & What We Did',
      'Brand Guidelines & Deliverables',
      'Logo & Identity Mockups',
    ],
  },
  {
    id: 'slot-content',
    index: '06',
    title: 'Digital Content & Storytelling Drop',
    category: 'Digital Content Creation',
    clientLabel: 'Client details coming soon',
    yearLabel: 'TBD',
    summary:
      'Reserved showcase space for multi-format launch assets uniting graphics, video, and digital marketing storytelling.',
    fieldsReady: [
      'Campaign Title & Client Name',
      'Year & Live Link',
      'Content Strategy & Production',
      'Results / Outcome & Assets',
      'Campaign Visual Gallery',
    ],
  },
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    index: '01',
    title: 'Discovery & Planning',
    summary:
      'We clarify your goals, target audience, visual direction, and exact deliverables so every project starts on solid ground.',
    deliverableHint: 'Brief alignment & clear project roadmap',
  },
  {
    index: '02',
    title: 'Design & Strategy',
    summary:
      'We craft the visual language, layouts, storyboards, and user experience—balancing sharp creativity with usability.',
    deliverableHint: 'Concepts, layouts & creative direction',
  },
  {
    index: '03',
    title: 'Development & Creation',
    summary:
      'Hassan builds fast, responsive websites while Zaviyaar produces graphics, posters, video edits, and digital content.',
    deliverableHint: 'Working web build & high-craft media assets',
  },
  {
    index: '04',
    title: 'Review & Refinement',
    summary:
      'We review everything together, polish spacing, motion, pacing, and responsiveness across desktop, tablet, and mobile.',
    deliverableHint: 'Feedback pass & quality optimization',
  },
  {
    index: '05',
    title: 'Final Delivery',
    summary:
      'We hand over production-ready websites, finalized creative exports, and clean files ready to launch and share.',
    deliverableHint: 'Live launch & finalized asset handover',
  },
];

export const SERVICE_OPTIONS: ServiceCategory[] = [
  'Website Design & Development',
  'Video Editing',
  'Graphic Design',
  'Social Media Creatives',
  'Brand Identity Design',
  'Digital Content Creation',
];

export const BUDGET_OPTIONS = [
  'Starter Scope',
  'Standard Project',
  'Full Package',
  'Custom Budget',
];

export interface FeaturedProjectItem {
  id: string;
  title: string;
  category: ServiceCategory;
  categoryLabel?: string;
  secondaryCategory?: ServiceCategory;
  client: string;
  year: string;
  summary: string;
  liveUrl: string;
  imageUrl: string;
  videoUrl?: string;
  mutedVideo?: boolean;
  aspectHint: 'vertical' | 'landscape';
  screenshots?: Array<{ url: string; caption?: string }>;
  deliverables: string[];
}

export const FEATURED_PROJECTS: FeaturedProjectItem[] = [
  {
    id: 'zevora-tech-ecommerce',
    title: 'ZevoraTech – Modern E-commerce Website',
    category: 'Website Design & Development',
    client: 'ZevoraTech',
    year: '2026',
    summary:
      'Designed and developed a modern, premium-looking e-commerce website for ZevoraTech, focused on showcasing technology products through an engaging interface and smooth browsing experience.',
    liveUrl: 'https://zevora-tech.vercel.app/',
    imageUrl: '/assets/videos/zevora-tech-hero.jpg',
    videoUrl: '/assets/videos/zevora-tech-demo-silent.mp4',
    mutedVideo: true,
    aspectHint: 'landscape',
    screenshots: [
      {
        url: '/assets/aistudio/ss1zevora_09eacec2.png',
        caption: 'Storefront Catalog',
      },
      {
        url: '/assets/aistudio/ss2zevora_1e3f9b73.png',
        caption: 'Interactive FAQ Guide',
      },
    ],
    deliverables: [
      'Modern and responsive website design.',
      'Clean, product-focused UI and layout.',
      'Interactive elements and smooth user experience.',
      'Optimized structure for desktop and mobile devices.',
    ],
  },
  {
    id: 'creator-confidence-reel',
    title: 'Creator Confidence – Social Media Reel',
    category: 'Video Editing',
    categoryLabel: 'Video Editing / Social Media Content',
    secondaryCategory: 'Social Media Creatives',
    client: 'Personal Brand / Content Creator',
    year: '2026',
    summary:
      'A dynamic, creator-focused social media reel designed to deliver an engaging message through professional video editing, bold typography, and creative visual storytelling.',
    liveUrl: '',
    imageUrl: '/assets/videos/creator-confidence-poster.jpg',
    videoUrl: '/assets/aistudio/467e2349cabe9e18cd890db460d0facd_720w_969d0e0e.mp4',
    aspectHint: 'vertical',
    deliverables: [
      'Professional short-form video editing with smooth cuts and engaging transitions.',
      'Animated text captions, typography, and creative visual effects.',
      'Vertical 9:16 reel optimized for Instagram and social media engagement.',
    ],
  },
  {
    id: 'power-of-understanding',
    title: 'The Power of Understanding',
    category: 'Video Editing',
    categoryLabel: 'Video Editing & Motion Graphics',
    secondaryCategory: 'Digital Content Creation',
    client: 'Podcast / Personal Brand',
    year: '2026',
    summary:
      'A cinematic short-form video edit focused on storytelling and meaningful conversations. Designed to capture attention through engaging visuals, dynamic subtitles and smooth transitions.',
    liveUrl: '',
    imageUrl: '/assets/videos/power-of-understanding-poster.jpg',
    videoUrl: '/assets/videos/power-of-understanding.mp4',
    aspectHint: 'vertical',
    deliverables: [
      'Professional video editing with carefully selected clips and seamless transitions.',
      'Animated typography, synchronized subtitles and engaging text animations.',
      'Cinematic storytelling with visual pacing and a polished social-media-ready format.',
    ],
  },
  {
    id: 'porsche-gt3-rs-poster',
    title: 'Porsche GT3 RS – Automotive Poster Design',
    category: 'Graphic Design',
    categoryLabel: 'Graphic Design / Automotive Advertisement',
    client: 'Porsche',
    year: '2026',
    summary:
      "A premium automotive promotional poster featuring the Porsche 911 GT3 RS, designed with bold typography, a vibrant yellow theme and a high-end visual composition to highlight the car's performance and luxury.",
    liveUrl: '',
    imageUrl: '/assets/aistudio/11_a10fac69.jpg',
    aspectHint: 'vertical',
    deliverables: [
      'Premium automotive poster design with bold typography and professional layout.',
      'High-quality car imagery, performance specifications and branding elements.',
      'Custom yellow and black color scheme with a luxury advertising aesthetic.',
    ],
  },
  {
    id: 'coffee-boba-advertisement',
    title: 'Coffee Boba – Product Advertisement',
    category: 'Graphic Design',
    categoryLabel: 'Graphic Design / Product Advertisement',
    client: 'NAKOA',
    year: '2026',
    summary:
      'A creative product advertisement showcasing Coffee Boba with an attractive caramel-brown color palette, realistic product presentation and floating coffee beans and blueberries to create an eye-catching promotional design.',
    liveUrl: '',
    imageUrl: '/assets/aistudio/22_4e7ebffd.jpg',
    aspectHint: 'vertical',
    deliverables: [
      'Creative product-focused advertising poster.',
      'Realistic product composition with floating ingredients and visual effects.',
      'Professional typography, branding and promotional elements.',
    ],
  },
  {
    id: 'hot-delicious-burger-poster',
    title: 'Hot & Delicious – Burger Advertisement',
    category: 'Graphic Design',
    categoryLabel: 'Graphic Design / Food & Restaurant Advertisement',
    client: 'Burger Promotional Concept',
    year: '2026',
    summary:
      "An eye-catching food advertisement featuring a delicious crispy chicken burger, designed with bold green typography, an attractive black background and promotional discount elements to grab customers' attention.",
    liveUrl: '',
    imageUrl: '/assets/aistudio/33_02456d6b.jpg',
    aspectHint: 'vertical',
    deliverables: [
      'High-quality food promotional poster design.',
      'Creative burger composition with realistic food imagery.',
      'Bold typography, discount offer elements and a vibrant green-and-black theme.',
    ],
  },
  {
    id: 'blueberry-lemonade-poster',
    title: 'Blueberry Lemonade – Promotional Poster',
    category: 'Graphic Design',
    categoryLabel: 'Graphic Design / Advertising Poster',
    client: 'Dave Drinks',
    year: '2026',
    summary:
      'A vibrant and eye-catching promotional poster designed for Dave Drinks to showcase its Blueberry Lemonade. Featuring refreshing fruit visuals, bold typography, and an attractive blue-purple color palette to create a premium beverage advertising experience.',
    liveUrl: '',
    imageUrl: '/assets/aistudio/44_bee89d59.jpg',
    aspectHint: 'vertical',
    deliverables: [
      'Custom promotional poster design with creative product presentation and high-quality visual composition.',
      'Bold typography, vibrant color grading, and realistic fruit and beverage imagery.',
      'Professional advertising layout designed to attract attention across digital and social media platforms.',
    ],
  },
];
