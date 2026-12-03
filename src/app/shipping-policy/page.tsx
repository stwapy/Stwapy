import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { MessageCircle, ArrowLeft, Phone, MapPin } from 'lucide-react';
import { JsonLd, buildBreadcrumbSchema } from '@/components/seo/JsonLd';

export const metadata: Metadata = {
  title: 'Direct Campus Meetup Policy (No Delivery)',
  description:
    'Learn how Stwapy connects college buyers and sellers directly via in-app chat and phone for safe on-campus meetups without courier delivery fees.',
  alternates: {
    canonical: '/shipping-policy',
  },
};

export default function ShippingPolicyPage() {
  return (
    <div className="min-h-screen bg-slate-50/70 py-12 px-4 sm:px-6 lg:px-8">
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: 'Home', url: '/' },
          { name: 'Campus Meetup Policy', url: '/shipping-policy' },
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
          <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-800 flex items-center justify-center">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-900">
              Direct Campus Meetup Policy (No Delivery)
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Operated by Stwapy Technologies Pvt LTD
            </p>
          </div>
        </div>

        <div className="space-y-4 text-xs text-slate-600 leading-relaxed">
          <section className="space-y-1">
            <h2 className="font-bold text-slate-800 text-sm">
              1. No Courier or Delivery Service
            </h2>
            <p>
              Stwapy is a peer-to-peer student classifieds and campus
              marketplace. We do not operate courier shipping or doorstep
              delivery.
            </p>
          </section>

          <section className="space-y-1">
            <h2 className="font-bold text-slate-800 text-sm">
              2. Direct Chat &amp; Phone Contact
            </h2>
            <p className="flex items-center gap-1.5">
              <MessageCircle className="w-3.5 h-3.5 text-[#5423A5] shrink-0" />
              <Phone className="w-3.5 h-3.5 text-[#FF7900] shrink-0" />
              <span>
                Buyers and sellers connect directly using in-app chat or the
                seller&apos;s listed phone number to agree on a price and safe
                public campus meetup point.
              </span>
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
