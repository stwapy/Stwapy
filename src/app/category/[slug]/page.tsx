import React from 'react';
import type { Metadata } from 'next';
import { FALLBACK_CATEGORIES, type Category } from '@/lib/api';
import {
  DEFAULT_OG_IMAGE,
  SITE_URL,
  fetchServerCategories,
  fetchServerListings,
  truncateMetaDescription,
} from '@/lib/seo';
import {
  JsonLd,
  buildBreadcrumbSchema,
  buildCollectionPageSchema,
} from '@/components/seo/JsonLd';
import CategoryClient from '@/components/marketplace/CategoryClient';

export const dynamic = 'force-dynamic';

type Props = {
  params: Promise<{ slug: string }>;
};

const SLUG_LABELS: Record<string, { name: string; description: string }> = {
  'books-study-materials': {
    name: 'Books & Study Materials',
    description:
      'Buy and sell second-hand engineering textbooks, medical reference books, semester notes, and solved question banks on campus.',
  },
  'engineering-equipment': {
    name: 'Engineering Equipment',
    description:
      'Find pre-owned mini drafters, drawing boards, lab aprons, multimeters, and breadboards from verified college seniors.',
  },
  'electronics-gadgets': {
    name: 'Electronics & Gadgets',
    description:
      'Shop pre-owned scientific calculators, headphones, smartwatches, power adapters, and speakers directly from students.',
  },
  'laptops-accessories': {
    name: 'Laptops & Accessories',
    description:
      'Discover pre-loved coding laptops, cooling pads, keyboards, mice, and laptop bags from verified campus peers.',
  },
  'mobiles-accessories': {
    name: 'Mobile Phones & Accessories',
    description:
      'Buy and sell verified student smartphones, fast chargers, and power banks via direct campus meetup.',
  },
  'hostel-room-essentials': {
    name: 'Hostel & Room Essentials',
    description:
      'Affordable pre-owned mattresses, electric kettles, air coolers, clothes racks, and study lamps for hostel living.',
  },
  furniture: {
    name: 'Study Furniture',
    description:
      'Pre-owned folding study tables, ergonomic chairs, and book racks passed down between graduating and incoming students.',
  },
  'bicycles-transport': {
    name: 'Bicycles & Transport',
    description:
      'Geared cycles, campus commuter bicycles, helmets, and locks ready for direct handover on campus.',
  },
  'project-components': {
    name: 'Project & IoT Components',
    description:
      'Arduino boards, Raspberry Pi, sensors, motors, and robotics modules shared by engineering students.',
  },
  'laboratory-equipment': {
    name: 'Laboratory Equipment',
    description:
      'Medical dissection kits, bone sets, lab coats, stethoscopes, and chemistry glassware from seniors.',
  },
  'musical-instruments': {
    name: 'Musical Instruments',
    description:
      'Pre-owned acoustic guitars, electronic keyboards, ukuleles, and flutes sold by college students.',
  },
  'sports-fitness': {
    name: 'Sports & Fitness Equipment',
    description:
      'Badminton racquets, cricket bats, footballs, and gym weights available on campus.',
  },
  'free-giveaways': {
    name: 'Free Items & Giveaways',
    description:
      'Free textbooks, handwritten notes, and hostel room items passed down by graduating seniors on Stwapy.',
  },
};

function findCategory(slug: string, categories: Category[]): Category | null {
  const normalized = slug.toLowerCase();
  const matched = categories.find(
    (c) =>
      c.slug?.toLowerCase() === normalized ||
      c.id?.toLowerCase() === normalized
  );
  if (matched) return matched;

  const fallbackMeta = SLUG_LABELS[normalized];
  if (fallbackMeta) {
    return {
      id: normalized,
      name: fallbackMeta.name,
      slug: normalized,
      description: fallbackMeta.description,
      icon: 'Boxes',
      subcategories: [],
    };
  }
  return null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const apiCategories = await fetchServerCategories();
  const category = findCategory(
    slug,
    apiCategories.length > 0 ? apiCategories : FALLBACK_CATEGORIES
  );

  const displayName =
    category?.name ||
    slug
      .replace(/-/g, ' ')
      .replace(/\b\w/g, (ch) => ch.toUpperCase());

  const title = `${displayName} — Used Student Marketplace`;
  const description = truncateMetaDescription(
    category?.description ||
      `Browse verified second-hand ${displayName} listed by college students on Stwapy for direct campus meetup.`
  );

  return {
    title,
    description,
    alternates: {
      canonical: `/category/${slug}`,
    },
    openGraph: {
      type: 'website',
      url: `${SITE_URL}/category/${slug}`,
      title,
      description,
      images: [{ url: DEFAULT_OG_IMAGE, alt: `${displayName} on Stwapy` }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [DEFAULT_OG_IMAGE],
    },
  };
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const apiCategories = await fetchServerCategories();
  const allCategories =
    apiCategories.length > 0 ? apiCategories : FALLBACK_CATEGORIES;
  const category = findCategory(slug, allCategories);
  const listings = await fetchServerListings({
    categoryId: category?.id || slug,
  });

  const displayName =
    category?.name ||
    slug
      .replace(/-/g, ' ')
      .replace(/\b\w/g, (ch) => ch.toUpperCase());
  const description =
    category?.description ||
    `Browse genuine pre-owned ${displayName} passed down between college students.`;

  return (
    <>
      <JsonLd
        data={[
          buildCollectionPageSchema({
            name: displayName,
            description,
            url: `/category/${slug}`,
            listings,
          }),
          buildBreadcrumbSchema([
            { name: 'Home', url: '/' },
            { name: displayName, url: `/category/${slug}` },
          ]),
        ]}
      />
      <CategoryClient
        slug={slug}
        initialCategory={category}
        initialListings={listings}
      />
    </>
  );
}
