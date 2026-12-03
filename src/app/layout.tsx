import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import OnboardingModal from '@/components/auth/OnboardingModal';
import { SITE_URL, SITE_NAME, COMPANY_NAME, DEFAULT_OG_IMAGE } from '@/lib/seo';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Stwapy — Verified Student Marketplace & Campus Shopping',
    template: '%s | Stwapy',
  },
  description:
    'Buy, sell, and exchange second-hand engineering books, drafters, calculators, laptops, bicycles, and hostel essentials with verified students on your campus.',
  applicationName: SITE_NAME,
  authors: [{ name: COMPANY_NAME }],
  creator: COMPANY_NAME,
  publisher: COMPANY_NAME,
  alternates: {
    canonical: '/',
  },
  icons: {
    icon: '/logo/LOGO.png',
    shortcut: '/logo/LOGO.png',
    apple: '/logo/LOGO.png',
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: SITE_URL,
    siteName: SITE_NAME,
    title: 'Stwapy — Verified Student Marketplace & Campus Shopping',
    description:
      'Discover affordable pre-owned college textbooks, engineering drafters, laptops, bicycles, and hostel essentials from verified students across campuses.',
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: 'Stwapy — Verified Campus Student Marketplace',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Stwapy — Verified Student Marketplace & Campus Shopping',
    description:
      'Buy and sell second-hand textbooks, drafters, laptops, bicycles, and hostel essentials directly on campus.',
    images: [DEFAULT_OG_IMAGE],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen flex flex-col bg-slate-50 text-slate-900">
        <AuthProvider>
          <CartProvider>
            <Navbar />
            <OnboardingModal />
            <main className="flex-1">{children}</main>
            <Footer />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
