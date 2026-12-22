export type Discipline =
  | 'Logo Design'
  | 'Brand Identity'
  | 'Packaging Design'
  | 'Visual Systems'
  | 'Editorial & Print';

export type Sector =
  | 'Tourism & Culture'
  | 'Food & Beverage'
  | 'Fashion & Retail'
  | 'Mobility & Lifestyle'
  | 'Arts & Dance'
  | 'Technology & Finance'
  | 'Consumer Goods'
  | 'Publishing & Literature'
  | 'Furniture & Interiors';

export type ArchiveColorId =
  | 'obsidian'
  | 'vermilion'
  | 'stone'
  | 'cobalt'
  | 'forest'
  | 'ochre';

export type ArtworkPreset = 'none' | 'swiss-grid' | 'circular-kinetic';

export type CaseStudyBlockType = 'image' | 'diptych' | 'triptych' | 'text' | 'quote';

export interface CaseStudyBlock {
  id: string;
  type: CaseStudyBlockType;
  heading?: string;
  body?: string;
  quote?: string;
  attribution?: string;
  imageUrl?: string;
  imageCaption?: string;
  secondaryImageUrl?: string;
  secondaryCaption?: string;
  thirdImageUrl?: string;
  thirdCaption?: string;
  artworkPreset?: ArtworkPreset;
  diptychAspect?: '16/9' | '5/3' | '4/3' | '1/1' | '3/4' | '2/3';
}

export interface Project {
  id: string;
  title: string;
  client: string;
  discipline: Discipline;
  sector: Sector;
  year: string;
  summary: string;
  overview: string;
  deliverables: string;
  credits: string;
  behanceUrl?: string;
  purchaseLinks?: {label: string; url: string}[];
  paletteSwatches?: string[];
  coverImage: string;
  artworkPreset?: ArtworkPreset;
  colorFamily: ArchiveColorId;
  layoutSpan: 'wide' | 'standard' | 'portrait' | 'full';
  cardAspect?: 'auto' | 'portrait' | 'square' | 'landscape' | 'cinema';
  imagePosition?: 'center' | 'top' | 'bottom' | 'left' | 'right';
  imageFit?: 'cover' | 'contain';
  featuredInHero: boolean;
  contentRevision?: number;
  blocks: CaseStudyBlock[];
}

export interface StudioMetric {
  id: string;
  value: string;
  label: string;
}

export interface DesignPillar {
  id: string;
  number: string;
  title: string;
  description: string;
}

export interface ProcessStep {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  description: string;
}

export interface ServiceOffering {
  id: string;
  number: string;
  title: string;
  description: string;
  imageUrl: string;
}

export interface PricingTier {
  id: string;
  title: string;
  serviceValue: string;
  priceUsd: string;
  priceInr: string;
  unit: string;
  description: string;
  highlights: string;
}

export interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  company: string;
  logoUrl: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface StudioInfo {
  brandName: string;
  logoWordmarkUrl: string;
  logoWordmarkWhiteUrl: string;
  logoMarkUrl: string;
  footerManifesto: string;
  founderName: string;
  founderRole: string;
  founderPhotoUrl: string;
  heroHeadline: string;
  heroSubline: string;
  heroLead: string;
  marqueeItems: string;
  pillarsHeadline: string;
  processHeadline: string;
  servicesHeadline: string;
  servicesLead: string;
  pricingNote: string;
  aboutHeadline: string;
  aboutParagraphOne: string;
  aboutParagraphTwo: string;
  aboutParagraphThree: string;
  directionHeadline: string;
  directionBody: string;
  designedForYouHeadline: string;
  designedForYouBody: string;
  contactHeadline: string;
  contactLead: string;
  email: string;
  phone: string;
  location: string;
  instagramHandle: string;
  instagramUrl: string;
  linkedinHandle: string;
  linkedinUrl: string;
  behanceHandle: string;
  metrics: StudioMetric[];
  designPillars: DesignPillar[];
  processSteps: ProcessStep[];
  services: ServiceOffering[];
  pricingTiers: PricingTier[];
  testimonials: TestimonialItem[];
  faqs: FaqItem[];
}

export interface PortfolioData {
  studio: StudioInfo;
  projects: Project[];
}

export const DISCIPLINES: Discipline[] = [
  'Logo Design',
  'Brand Identity',
  'Packaging Design',
  'Visual Systems',
  'Editorial & Print',
];

export const SECTORS: Sector[] = [
  'Tourism & Culture',
  'Food & Beverage',
  'Fashion & Retail',
  'Mobility & Lifestyle',
  'Arts & Dance',
  'Technology & Finance',
  'Consumer Goods',
  'Publishing & Literature',
  'Furniture & Interiors',
];

export const ARCHIVE_COLORS: {
  id: ArchiveColorId;
  label: string;
  hex: string;
}[] = [
  {id: 'obsidian', label: 'Obsidian', hex: '#141414'},
  {id: 'vermilion', label: 'Vermilion', hex: '#D9232E'},
  {id: 'cobalt', label: 'Cobalt', hex: '#1D4ED8'},
  {id: 'forest', label: 'Forest', hex: '#1F4E3D'},
  {id: 'ochre', label: 'Ochre', hex: '#C68B2C'},
  {id: 'stone', label: 'Warm Stone', hex: '#D6D1C7'},
];
