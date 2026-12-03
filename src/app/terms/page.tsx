import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { JsonLd, buildBreadcrumbSchema } from '@/components/seo/JsonLd';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description:
    'Review Stwapy Technologies Pvt. Ltd. Terms of Service covering campus marketplace scope, direct campus meetups, listing fees, and Sponsored Boost plans.',
  alternates: {
    canonical: '/terms',
  },
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-slate-50/70 py-12 px-4 sm:px-6 lg:px-8">
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: 'Home', url: '/' },
          { name: 'Terms of Service', url: '/terms' },
        ])}
      />
      <div className="max-w-3xl mx-auto bg-white p-8 sm:p-12 rounded-3xl border border-slate-200/80 shadow-xs space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-purple-800 mb-2"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </Link>

        <div>
          <h1 className="text-2xl font-black text-slate-900">Terms of Service</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Operated by Stwapy Technologies Pvt LTD • Effective October 2026
          </p>
        </div>

        <div className="space-y-4 text-xs text-slate-600 leading-relaxed">
          <section className="space-y-1">
            <h2 className="font-bold text-slate-800 text-sm">
              1. Platform Scope
            </h2>
            <p>
              Stwapy is a campus-oriented marketplace platform connecting
              students, faculties, and verified collegiate sellers across
              recognized institutions in Odisha, India.
            </p>
          </section>

          <section className="space-y-1">
            <h2 className="font-bold text-slate-800 text-sm">
              2. Direct Contact &amp; Campus Meetups (No Delivery)
            </h2>
            <p>
              Stwapy provides direct buyer-to-seller communication through
              in-app chat and direct phone contact only. Stwapy does not
              operate shipping, courier delivery, or escrow holding services.
              Users must inspect items in person within safe campus public zones
              before completing peer-to-peer payment.
            </p>
          </section>

          <section className="space-y-1">
            <h2 className="font-bold text-slate-800 text-sm">
              3. Listing Fees &amp; Sponsored Boost Plans (Non-Refundable)
            </h2>
            <p>
              Listing fees are determined by dynamic price-range fee slabs
              configured by platform administration. Optional Sponsored Boost
              upgrades (24 Hours ₹9, 3 Days ₹19, 5 Days ₹39) promote listings to
              top marketplace positions. All listing fees and Sponsored Boost
              fees paid on Stwapy are strictly non-refundable under all
              circumstances.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
