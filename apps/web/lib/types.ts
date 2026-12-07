export type Plan = {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  pricePaise: number;
  credits: number;
  validityDays: number;
  features: string[];
  isActive: boolean;
  autoRenewAllowed: boolean;
  sortOrder: number;
};

export type SampleDrink = {
  id: string;
  name: string;
  category: string;
  pricePaise: number;
  upgradePaise: number;
  imageUrl: string | null;
};

export type CafeSummary = {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  locality: string;
  coverUrl: string | null;
  ratingAvg: number;
  ratingCount: number;
  isFeatured: boolean;
  latitude: number | null;
  longitude: number | null;
  eligibleDrinkCount: number;
  cheapestRetailPaise: number | null;
  sampleDrinks: SampleDrink[];
  redemptionCount: number;
  distanceKm: number | null;
};

export type MenuItem = {
  id: string;
  name: string;
  description: string | null;
  category: string;
  pricePaise: number;
  upgradePaise: number;
  isAvailable: boolean;
  isMembershipEligible: boolean;
  imageUrl: string | null;
  tags: string[];
};

export type Review = {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  user: { name: string; avatarUrl: string | null };
};

export type CafeDetail = CafeSummary & {
  description: string | null;
  address: string;
  landmark: string | null;
  phone: string | null;
  instagram: string | null;
  amenities: string[];
  openingHours: Record<string, { open: string; close: string; closed?: boolean }> | null;
  images: string[];
  menu: { category: string; items: MenuItem[] }[];
  reviews: Review[];
  offers: { id: string; title: string; description: string | null }[];
};

export type Locality = { locality: string; cafeCount: number };

export type Offer = {
  id: string;
  title: string;
  description: string | null;
  code: string | null;
  endsAt: string | null;
};

export type HomePayload = {
  featured: CafeSummary[];
  trending: CafeSummary[];
  newest: CafeSummary[];
  plans: Plan[];
  localities: Locality[];
  offers: Offer[];
  stats: { cafeCount: number; memberCount: number; redemptionCount: number };
  generatedAt: string;
};

export type CafeListPayload = {
  items: CafeSummary[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
};
