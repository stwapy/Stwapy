import type { MetadataRoute } from 'next';
import { SITE_NAME } from '@/lib/seo';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE_NAME} — Verified Student Marketplace`,
    short_name: SITE_NAME,
    description:
      'Buy, sell, and exchange second-hand textbooks, drafters, calculators, laptops, bicycles, and hostel essentials directly with verified college students.',
    start_url: '/',
    display: 'standalone',
    background_color: '#F5F5F7',
    theme_color: '#5423A5',
    icons: [
      {
        src: '/logo/LOGO.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  };
}
