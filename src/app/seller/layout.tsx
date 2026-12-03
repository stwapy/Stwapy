import React from 'react';
import type { Metadata } from 'next';
import SellerSidebarLayout from '@/components/seller/SellerSidebarLayout';

export const metadata: Metadata = {
  title: 'Seller Hub',
  robots: { index: false, follow: false },
};

export default function SellerLayout({ children }: { children: React.ReactNode }) {
  return <SellerSidebarLayout>{children}</SellerSidebarLayout>;
}
