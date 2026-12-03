import React from 'react';
import type { Listing } from '@/lib/api';
import { SITE_URL, SITE_NAME, COMPANY_NAME } from '@/lib/seo';

interface JsonLdProps {
  data: Record<string, unknown> | Record<string, unknown>[];
}

/**
 * Renders structured data (JSON-LD) safely for search engines.
 */
export function JsonLd({ data }: JsonLdProps) {
  const serialized = JSON.stringify(data).replace(/</g, '\\u003c');
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serialized }}
    />
  );
}

export function buildOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    legalName: COMPANY_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/logo/LOGO.png`,
    email: 'support@stwapy.com',
    sameAs: [
      'https://instagram.com/stwapy',
      'https://linkedin.com/company/stwapy',
      'https://twitter.com/stwapy',
      'https://youtube.com/@stwapy',
    ],
  };
}

export function buildWebSiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: SITE_URL,
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE_URL}/search?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

export function buildBreadcrumbSchema(
  items: { name: string; url: string }[]
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url.startsWith('http') ? item.url : `${SITE_URL}${item.url}`,
    })),
  };
}

const CONDITION_SCHEMA_MAP: Record<string, string> = {
  NEW: 'https://schema.org/NewCondition',
  LIKE_NEW: 'https://schema.org/UsedCondition',
  GOOD: 'https://schema.org/UsedCondition',
  FAIR: 'https://schema.org/UsedCondition',
  FOR_PARTS: 'https://schema.org/DamagedCondition',
};

export function buildProductSchema(listing: Listing) {
  const images =
    listing.images && listing.images.length > 0
      ? listing.images.map((img) => img.url).filter(Boolean)
      : [`${SITE_URL}/logo/LOGOFULL.jpeg`];

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: listing.title,
    description: listing.description,
    image: images,
    category: listing.categoryName,
    itemCondition:
      CONDITION_SCHEMA_MAP[listing.condition] || 'https://schema.org/UsedCondition',
    offers: {
      '@type': 'Offer',
      url: `${SITE_URL}/listing/${listing.id}`,
      priceCurrency: 'INR',
      price: listing.price,
      availability:
        listing.status === 'SOLD'
          ? 'https://schema.org/SoldOut'
          : 'https://schema.org/InStock',
      itemCondition:
        CONDITION_SCHEMA_MAP[listing.condition] || 'https://schema.org/UsedCondition',
      seller: {
        '@type': 'Person',
        name: listing.sellerName,
      },
      areaServed: {
        '@type': 'Place',
        name: [listing.institutionName, listing.city, listing.district]
          .filter(Boolean)
          .join(', '),
      },
    },
  };
}

export function buildCollectionPageSchema({
  name,
  description,
  url,
  listings,
}: {
  name: string;
  description: string;
  url: string;
  listings: Listing[];
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name,
    description,
    url: url.startsWith('http') ? url : `${SITE_URL}${url}`,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: listings.length,
      itemListElement: listings.slice(0, 20).map((item, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        url: `${SITE_URL}/listing/${item.id}`,
        name: item.title,
      })),
    },
  };
}

export function buildFaqSchema(faqs: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.a,
      },
    })),
  };
}
