import type { Category, Listing } from '@/lib/api';

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || 'https://stwapy.com'
).replace(/\/+$/, '');

export const SITE_NAME = 'Stwapy';
export const COMPANY_NAME = 'Stwapy Technologies Pvt. Ltd.';
export const DEFAULT_OG_IMAGE = '/logo/LOGOFULL.jpeg';
export const CENTRAL_API_BASE =
  process.env.NEXT_PUBLIC_CENTRAL_API_URL || 'http://localhost:4000/api/v1';

/**
 * Builds an absolute canonical URL for a given site path.
 */
export function buildCanonicalUrl(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${SITE_URL}${normalized === '/' ? '' : normalized}`;
}

/**
 * Truncates text cleanly at a word boundary for meta descriptions.
 */
export function truncateMetaDescription(text: string, maxLength = 158): string {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (cleaned.length <= maxLength) return cleaned;
  const sliced = cleaned.slice(0, maxLength - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > 80 ? sliced.slice(0, lastSpace) : sliced).trim()}…`;
}

/**
 * Converts a name or label into a URL-friendly slug.
 */
export function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Maps internal category IDs or names to their canonical URL slug.
 */
const CATEGORY_ID_TO_SLUG: Record<string, string> = {
  'cat-books': 'books-study-materials',
  'cat-engg-equip': 'engineering-equipment',
  'cat-electronics': 'electronics-gadgets',
  'cat-laptops': 'laptops-accessories',
  'cat-mobile': 'mobiles-accessories',
  'cat-hostel': 'hostel-room-essentials',
  'cat-furniture': 'furniture',
  'cat-bicycles': 'bicycles-transport',
  'cat-projects': 'project-components',
  'cat-lab-equip': 'laboratory-equipment',
  'cat-instruments': 'musical-instruments',
  'cat-sports': 'sports-fitness',
  'cat-giveaways': 'free-giveaways',
  'cat-stationery': 'calculators-kits',
  'cat-vehicles': 'bicycles-cycles',
  'cat-medical': 'medical-lab',
  'cat-gadgets': 'audio-gadgets',
};

export function resolveCategorySlug(
  categoryIdOrSlug?: string,
  categoryName?: string,
  categories?: Category[]
): string {
  if (categories && categories.length > 0 && categoryIdOrSlug) {
    const matched = categories.find(
      (c) =>
        c.id.toLowerCase() === categoryIdOrSlug.toLowerCase() ||
        c.slug.toLowerCase() === categoryIdOrSlug.toLowerCase()
    );
    if (matched?.slug) return matched.slug;
  }
  if (categoryIdOrSlug && CATEGORY_ID_TO_SLUG[categoryIdOrSlug]) {
    return CATEGORY_ID_TO_SLUG[categoryIdOrSlug];
  }
  if (categoryName) {
    return slugify(categoryName);
  }
  return categoryIdOrSlug ? slugify(categoryIdOrSlug) : 'all';
}

/**
 * Server-side API fetch helper with short timeout so SSR/metadata/sitemap
 * degrades gracefully if the backend API is offline during build or render.
 */
export async function fetchServerApi<T>(
  path: string,
  revalidateSeconds = 300
): Promise<T | null> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    const res = await fetch(`${CENTRAL_API_BASE}${path}`, {
      signal: controller.signal,
      next: { revalidate: revalidateSeconds },
      headers: {
        accept: 'application/json',
      },
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const json = await res.json();
    return (json?.data ?? json) as T;
  } catch {
    return null;
  }
}

export async function fetchServerListings(
  params: Record<string, string | number | undefined> = {}
): Promise<Listing[]> {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== '') query.append(key, String(val));
  });
  const qs = query.toString() ? `?${query.toString()}` : '';
  const data = await fetchServerApi<Listing[]>(`/odisha/listings${qs}`, 120);
  return Array.isArray(data) ? data : [];
}

export async function fetchServerListingById(
  id: string
): Promise<(Listing & { sellerOtherListings?: Listing[] }) | null> {
  if (!id) return null;
  return fetchServerApi<Listing & { sellerOtherListings?: Listing[] }>(
    `/odisha/listings/${encodeURIComponent(id)}`,
    120
  );
}

export async function fetchServerCategories(): Promise<Category[]> {
  const data = await fetchServerApi<Category[]>('/odisha/categories', 3600);
  return Array.isArray(data) ? data : [];
}
