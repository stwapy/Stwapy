import React from 'react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Post a Campus Listing',
  robots: { index: false, follow: false },
};

export default function PostLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
