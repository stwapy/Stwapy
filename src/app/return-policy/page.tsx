import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ShieldAlert, ArrowLeft, Zap } from 'lucide-react';
import { JsonLd, buildBreadcrumbSchema } from '@/components/seo/JsonLd';

export const metadata: Metadata = {
  title: 'Non-Refundable Fee & Sponsored Boost Policy',
  description:
    'Understand Stwapy\'s non-refundable listing fees, Sponsored Boost plans (24 Hours ₹9, 3 Days ₹19, 5 Days ₹39), and direct peer-to-peer exchange policy.',
  alternates: {
    canonical: '/return-policy',
  },
};

export default function ReturnPolicyPage() {
  return (
    <div className="min-h-screen bg-slate-50/70 py-12 px-4 sm:px-6 lg:px-8">
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: 'Home', url: '/' },
          { name: 'Fee & Boost Policy', url: '/return-policy' },
        ])}
      />
      <div className="max-w-3xl mx-auto bg-white p-8 sm:p-12 rounded-3xl border border-slate-200/80 shadow-xs space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-purple-800 mb-2"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </Link>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-900">
              Non-Refundable Fee &amp; Sponsored Boost Policy
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Operated by Stwapy Technologies Pvt LTD
            </p>
          </div>
        </div>

        <div className="space-y-4 text-xs text-slate-600 leading-relaxed">
          <section className="space-y-1">
            <h2 className="font-bold text-slate-800 text-sm">
              1. Sponsored Product Boosts (Strictly Non-Refundable)
            </h2>
            <p>
              Sellers can optionally boost listings for top placement and a
              Sponsored badge under our fixed plans:
            </p>
            <ul className="list-disc pl-5 space-y-1 mt-1 text-slate-700">
              <li>
                <strong>24 Hours Boost:</strong> ₹9 (Non-Refundable)
              </li>
              <li>
                <strong>3 Days Boost:</strong> ₹19 (Non-Refundable)
              </li>
              <li>
                <strong>5 Days Boost:</strong> ₹39 (Non-Refundable)
              </li>
            </ul>
            <p className="mt-1">
              Once a boost is activated, no refunds or partial credits are
              issued if the item sells early, is paused, or is deleted by the
              seller.
            </p>
          </section>

          <section className="space-y-1">
            <h2 className="font-bold text-slate-800 text-sm">
              2. Price-Range Listing Fees (Non-Refundable)
            </h2>
            <p>
              Listing fees are determined by the managed price-range tiers based
              on the item&apos;s asking price and are strictly non-refundable
              once the listing is published.
            </p>
          </section>

          <section className="space-y-1">
            <h2 className="font-bold text-slate-800 text-sm">
              3. Peer-to-Peer Item Exchanges
            </h2>
            <p className="flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-[#FF7900] shrink-0" />
              <span>
                Because Stwapy does not handle delivery or hold item payments,
                buyers must inspect items thoroughly in person before paying
                the seller directly.
              </span>
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
