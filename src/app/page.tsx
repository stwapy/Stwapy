import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import {
  FALLBACK_CATEGORIES,
  FALLBACK_DISTRICTS,
  FALLBACK_INSTITUTIONS,
  type District,
  type Institution,
} from '@/lib/api';
import {
  fetchServerApi,
  fetchServerCategories,
  fetchServerListings,
} from '@/lib/seo';
import {
  JsonLd,
  buildOrganizationSchema,
  buildWebSiteSchema,
} from '@/components/seo/JsonLd';
import HomeClient from '@/components/marketplace/HomeClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Stwapy — Verified Student Marketplace & Campus Shopping',
  description:
    'Buy, sell, and exchange second-hand engineering books, mini drafters, scientific calculators, laptops, bicycles, and hostel essentials directly with students on campus.',
  alternates: {
    canonical: '/',
  },
};

export default async function HomePage() {
  const [listings, categories, districts, institutions] = await Promise.all([
    fetchServerListings(),
    fetchServerCategories(),
    fetchServerApi<District[]>('/odisha/locations/districts', 3600),
    fetchServerApi<Institution[]>('/odisha/locations/institutions', 3600),
  ]);

  return (
    <>
      <JsonLd data={[buildOrganizationSchema(), buildWebSiteSchema()]} />
      <Suspense
        fallback={
          <div className="p-12 text-center text-xs text-slate-400">
            Loading Marketplace...
          </div>
        }
      >
        <HomeClient
          initialListings={listings}
          initialCategories={
            categories.length > 0 ? categories : FALLBACK_CATEGORIES
          }
          initialDistricts={
            Array.isArray(districts) && districts.length > 0
              ? districts
              : FALLBACK_DISTRICTS
          }
          initialInstitutions={
            Array.isArray(institutions) && institutions.length > 0
              ? institutions
              : FALLBACK_INSTITUTIONS
          }
        />
      </Suspense>
    </>
  );
}
