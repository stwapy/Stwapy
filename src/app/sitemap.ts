import type { MetadataRoute } from 'next';
import { FALLBACK_CATEGORIES } from '@/lib/api';
import {
  SITE_URL,
  fetchServerCategories,
  fetchServerListings,
} from '@/lib/seo';

export const revalidate = 1800;

const KNOWN_CATEGORY_SLUGS = [
  'books-study-materials',
  'engineering-equipment',
  'electronics-gadgets',
  'laptops-accessories',
  'mobiles-accessories',
  'hostel-room-essentials',
  'furniture',
  'bicycles-transport',
  'project-components',
  'laboratory-equipment',
  'musical-instruments',
  'sports-fitness',
  'free-giveaways',
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: now,
      changeFrequency: 'hourly',
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/about`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/safety`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/help`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/careers`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/terms`,
      lastModified: now,
      changeFrequency: 'yearly',
      priority: 0.4,
    },
    {
      url: `${SITE_URL}/privacy`,
      lastModified: now,
      changeFrequency: 'yearly',
      priority: 0.4,
    },
    {
      url: `${SITE_URL}/return-policy`,
      lastModified: now,
      changeFrequency: 'yearly',
      priority: 0.4,
    },
    {
      url: `${SITE_URL}/shipping-policy`,
      lastModified: now,
      changeFrequency: 'yearly',
      priority: 0.4,
    },
  ];

  const [apiCategories, apiListings] = await Promise.all([
    fetchServerCategories(),
    fetchServerListings(),
  ]);

  const categorySlugSet = new Set<string>(KNOWN_CATEGORY_SLUGS);
  for (const cat of apiCategories) {
    if (cat.slug) categorySlugSet.add(cat.slug);
  }
  for (const cat of FALLBACK_CATEGORIES) {
    if (cat.slug) categorySlugSet.add(cat.slug);
  }

  const categoryRoutes: MetadataRoute.Sitemap = Array.from(categorySlugSet).map(
    (slug) => ({
      url: `${SITE_URL}/category/${encodeURIComponent(slug)}`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.85,
    })
  );

  const listingRoutes: MetadataRoute.Sitemap = apiListings
    .filter((item) => item.id && item.status !== 'REJECTED')
    .map((item) => ({
      url: `${SITE_URL}/listing/${encodeURIComponent(item.id)}`,
      lastModified: item.createdAt ? new Date(item.createdAt) : now,
      changeFrequency: 'daily' as const,
      priority: 0.8,
    }));

  return [...staticRoutes, ...categoryRoutes, ...listingRoutes];
}
