export type Gender = 'Men' | 'Women' | 'Unisex';

export type FragranceFamily =
  | 'Woody'
  | 'Fresh'
  | 'Sweet'
  | 'Floral'
  | 'Oud'
  | 'Citrus'
  | 'Musky'
  | 'Oriental';

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  shortDescription: string;
  price: number;
  compareAtPrice?: number | null;
  discount?: number | null;
  images: string[];
  thumbnail: string;
  category: string;
  subCategory?: string;
  gender: Gender;
  fragranceFamily: FragranceFamily;
  topNotes: string[];
  middleNotes: string[];
  baseNotes: string[];
  longevity: string;
  projection: string;
  size: string;
  stock: number;
  sku: string;
  badge?: string;
  isFeatured: boolean;
  isBestSeller: boolean;
  isNew: boolean;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  sortOrder: number;
  isActive: boolean;
}

export interface Review {
  id: string;
  name: string;
  rating: number; // 1 to 5
  review: string;
  productName?: string;
  image?: string;
  date: string;
  isFeatured: boolean;
  isActive: boolean;
}

export interface TrustPillar {
  title: string;
  description: string;
  icon: string;
}

export interface HomepageConfig {
  hero: {
    enabled: boolean;
    badge: string;
    title: string;
    subtitle: string;
    buttonText: string;
    buttonLink: string;
    image: string;
    price?: string;
  };
  sections: {
    categoriesEnabled: boolean;
    bestSellersEnabled: boolean;
    fragranceDiscoveryEnabled: boolean;
    newArrivalsEnabled: boolean;
    whyVarnoxEnabled: boolean;
    reviewsEnabled: boolean;
    finalCtaEnabled: boolean;
  };
  whyVarnox: TrustPillar[];
  finalCta: {
    title: string;
    subtitle: string;
    primaryButtonText: string;
    primaryButtonLink: string;
    secondaryButtonText: string;
  };
  announcement: {
    enabled: boolean;
    text: string;
  };
  offer: {
    enabled: boolean;
    title: string;
    text: string;
    image: string;
    buttonText: string;
    buttonLink: string;
    price?: string;
  };
}

export interface WhatsAppLead {
  id: string;
  productId?: string;
  productName: string;
  price: number;
  size?: string;
  quantity: number;
  source: string;
  timestamp: string;
  device?: string;
}

export type AdminRole = 'Owner' | 'Admin' | 'Editor';

export interface AdminUser {
  id: string;
  email: string;
  role: AdminRole;
  addedAt: string;
  addedBy?: string;
}

export interface CustomSocialLink {
  id: string;
  platform: string;
  label: string;
  url: string;
}

export interface StoreSettings {
  brandName: string;
  tagline: string;
  logoUrl?: string;
  whatsappNumber: string; // '8801777808328'
  displayWhatsappNumber: string; // '01777-808328'
  currencySymbol: string; // '৳'
  address: string;
  email: string;
  phone?: string;
  facebookUrl?: string;
  instagramUrl?: string;
  tiktokUrl?: string;
  youtubeUrl?: string;
  customSocialLinks?: CustomSocialLink[];
  freeShippingThreshold: number;
  adminSecretKey?: string;
}

