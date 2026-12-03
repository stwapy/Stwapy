import React from 'react';
import type { Metadata } from 'next';
import {
  DEFAULT_OG_IMAGE,
  SITE_URL,
  fetchServerListingById,
  resolveCategorySlug,
  truncateMetaDescription,
} from '@/lib/seo';
import {
  JsonLd,
  buildBreadcrumbSchema,
  buildProductSchema,
} from '@/components/seo/JsonLd';
import ListingDetailClient from '@/components/marketplace/ListingDetailClient';

export const dynamic = 'force-dynamic';

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const listing = await fetchServerListingById(id);

  if (!listing) {
    return {
      title: 'Campus Listing Details',
      description:
        'View pre-owned textbooks, engineering gear, electronics, and campus essentials listed by verified students on Stwapy.',
      alternates: {
        canonical: `/listing/${id}`,
      },
    };
  }

  const priceText =
    listing.price === 0
      ? 'Free Giveaway'
      : `₹${listing.price.toLocaleString('en-IN')}`;
  const locationLabel = listing.institutionName || listing.city || 'Campus';
  const title = `${listing.title} (${priceText}) — ${locationLabel}`;
  const description = truncateMetaDescription(
    `${listing.condition.replace('_', ' ')} ${listing.categoryName} in ${listing.city}${listing.institutionName ? ` (${listing.institutionName})` : ''}. ${listing.description}`
  );
  const ogImage = listing.images?.[0]?.url || DEFAULT_OG_IMAGE;

  return {
    title,
    description,
    alternates: {
      canonical: `/listing/${id}`,
    },
    openGraph: {
      type: 'website',
      url: `${SITE_URL}/listing/${id}`,
      title,
      description,
      images: [
        {
          url: ogImage,
          alt: `${listing.title} on Stwapy`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage],
    },
  };
}

export default async function ListingDetailPage({ params }: Props) {
  const { id } = await params;
  const listing = await fetchServerListingById(id);

  const schemas: Record<string, unknown>[] = [];
  if (listing) {
    const categorySlug = resolveCategorySlug(
      listing.categoryId,
      listing.categoryName
    );
    schemas.push(
      buildProductSchema(listing),
      buildBreadcrumbSchema([
        { name: 'Campus Marketplace', url: '/' },
        { name: listing.categoryName, url: `/category/${categorySlug}` },
        { name: listing.title, url: `/listing/${listing.id}` },
      ])
    );
  }

  return (
    <>
      {schemas.length > 0 && <JsonLd data={schemas} />}
      <ListingDetailClient initialListing={listing} />
    </>
  );
}
