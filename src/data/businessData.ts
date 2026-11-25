export type BusinessCategory =
  | 'Skincare & Relief'
  | 'Cars & Autos'
  | 'General Brands';

export type VehicleBrand =
  | 'Lexus'
  | 'Toyota'
  | 'Mercedes-Benz'
  | 'Audi'
  | 'Honda'
  | 'Hyundai'
  | 'Other'
  | 'All Brands';

export type AutoBrandFilter = 'All Cars' | Exclude<VehicleBrand, 'All Brands'>;

export interface AutoSpecs {
  condition: string;
  inspectionNote: string;
  swapAvailable: boolean;
}

export interface ProductOrService {
  id: string;
  title: string;
  subtitle: string;
  category: BusinessCategory;
  brand?: VehicleBrand;
  price: string;
  numericPrice?: number;
  badge?: string;
  description: string;
  highlights: string[];
  images: string[];
  isQuantityBased: boolean;
  isCutout?: boolean;
  wholesaleNote?: string;
  autoSpecs?: AutoSpecs;
  createdAt?: string;
}

export interface ProfileConfig {
  brandName: string;
  ownerTitle: string;
  tagline: string;
  bio: string;
  location: string;
  officeLocation: string;
  cacNumber: string;
  businessHours: string;
  whatsappNumber: string;
  trustHighlights: {
    title: string;
    detail: string;
  }[];
}

export const PROFILE_CONFIG: ProfileConfig = {
  brandName: 'DR TEE MONEY',
  ownerTitle: 'CAC Registered Skincare & Multi-Brand Auto Dealer',
  tagline: 'Trusted Skincare Solutions, Verified Automobiles & Quality Brand Deals',
  bio: 'Direct access to original DR TEE MONEY skincare formulations, inspected foreign & locally used vehicles (Lexus, Toyota, Mercedes-Benz, Audi), and personalized product sourcing.',
  location: 'Lagos & Nationwide Delivery, Nigeria',
  officeLocation: 'Ogun State & Lagos, Nigeria',
  cacNumber: 'BN-XXXXXXX',
  businessHours: 'Mon – Sat: 8:00 AM – 8:00 PM WAT',
  whatsappNumber: '2348139347276',
  trustHighlights: [
    {
      title: 'CAC Registered Business (BN REG Verified)',
      detail: 'Registered Nigerian enterprise with transparent direct dealings.',
    },
    {
      title: '100% Original Formulations',
      detail: 'Authentic DR TEE MONEY Anti-Sport Cream & herbal relief balms.',
    },
    {
      title: 'Inspected Tokunbo & Nigerian-Used Cars',
      detail: 'Clean-title Lexus, Toyota, Mercedes-Benz & Audi with OBD scan welcome.',
    },
    {
      title: 'Nationwide Delivery',
      detail: 'Same-day/next-day Ogun & Lagos dispatch plus interstate waybill.',
    },
  ],
};

export const CATEGORIES: ('All' | BusinessCategory)[] = [
  'All',
  'Skincare & Relief',
  'Cars & Autos',
  'General Brands',
];

export const ADMIN_AUTO_BRANDS: Exclude<VehicleBrand, 'All Brands'>[] = [
  'Lexus',
  'Toyota',
  'Mercedes-Benz',
  'Audi',
  'Honda',
  'Hyundai',
  'Other',
];

const CATEGORY_TO_SLUG: Record<'All' | BusinessCategory, string> = {
  All: 'all',
  'Skincare & Relief': 'skincare',
  'Cars & Autos': 'autos',
  'General Brands': 'brands',
};

const SLUG_TO_CATEGORY: Record<string, 'All' | BusinessCategory> = {
  all: 'All',
  skincare: 'Skincare & Relief',
  autos: 'Cars & Autos',
  brands: 'General Brands',
};

export function getCategorySlug(category: 'All' | BusinessCategory): string {
  return CATEGORY_TO_SLUG[category];
}

export function getCategoryFromSlug(slug: string | null): 'All' | BusinessCategory | null {
  if (!slug) return null;
  return SLUG_TO_CATEGORY[slug.toLowerCase()] ?? null;
}
