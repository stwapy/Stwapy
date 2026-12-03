import React from 'react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Search Campus Listings',
  description:
    'Search second-hand college textbooks, engineering drafters, scientific calculators, laptops, bicycles, and hostel essentials across verified campuses.',
  robots: { index: false, follow: true },
};

export default function SearchLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
