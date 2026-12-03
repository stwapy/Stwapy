import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Mail, Phone } from 'lucide-react';
import {
  JsonLd,
  buildBreadcrumbSchema,
  buildFaqSchema,
} from '@/components/seo/JsonLd';
import HelpClient, { type FaqItem } from '@/components/support/HelpClient';

export const metadata: Metadata = {
  title: 'Help & Frequently Asked Questions',
  description:
    'Get answers about Stwapy campus meetups, direct buyer-seller chat & phone contact, Sponsored Boost plans, listing fees, and student ID verification.',
  alternates: {
    canonical: '/help',
  },
};

const FAQS: FaqItem[] = [
  {
    q: 'How do buyers and sellers contact each other? (Is there delivery?)',
    a: 'Stwapy does not provide shipping or courier delivery. Buyers can message sellers directly using Stwapy In-App Chat or call/WhatsApp the seller directly using the verified phone number on the listing page to agree on a safe campus meetup.',
  },
  {
    q: 'How does the Sponsored Product / Boost feature work?',
    a: 'Sellers can promote any active listing using Sponsored Boost plans: 24 Hours (₹9), 3 Days (₹19), or 5 Days (₹39). Sponsored products appear in the Sponsored Picks section and stay ranked at the top of marketplace search results until expiration.',
  },
  {
    q: 'Are listing fees and Sponsored Boost charges refundable?',
    a: 'No. Both price-range listing fees and Sponsored Boost charges (₹9 / ₹19 / ₹39) are strictly non-refundable once activated, even if you sell the item early or delete the listing.',
  },
  {
    q: 'How should I inspect items and pay the seller?',
    a: 'Always meet in a well-lit public area inside your college campus, inspect the textbook or gear thoroughly in person, and pay the seller directly via cash or UPI only after you are satisfied. Never pay advance booking money before seeing the item.',
  },
];

export default function HelpPage() {
  return (
    <div className="min-h-screen bg-slate-50/70 py-12 px-4 sm:px-6 lg:px-8">
      <JsonLd
        data={[
          buildFaqSchema(FAQS),
          buildBreadcrumbSchema([
            { name: 'Home', url: '/' },
            { name: 'Help & FAQs', url: '/help' },
          ]),
        ]}
      />
      <div className="max-w-4xl mx-auto space-y-8">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-purple-800"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </Link>

        {/* Hero Header */}
        <div className="bg-gradient-to-r from-purple-900 to-indigo-900 rounded-3xl p-8 sm:p-12 text-white shadow-md">
          <span className="text-xs font-bold text-purple-200 uppercase tracking-widest block mb-2">
            Stwapy Student Care
          </span>
          <h1 className="text-3xl font-black mb-3">How can we help you today?</h1>
          <p className="text-sm text-purple-200/90 max-w-xl">
            Get instant answers regarding direct chat &amp; phone contact, Sponsored
            Boosts, non-refundable listing fees, student verification, and safe
            campus meeting spots.
          </p>
        </div>

        {/* Contact Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center flex-shrink-0">
              <Mail className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-bold text-slate-900 text-sm">Email Support</h2>
              <p className="text-xs text-slate-500 mt-0.5">support@stwapy.com</p>
              <span className="text-[10px] text-emerald-600 font-semibold block mt-1">
                Average response: 2 hours
              </span>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center flex-shrink-0">
              <Phone className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-bold text-slate-900 text-sm">Campus Helpline</h2>
              <p className="text-xs text-slate-500 mt-0.5">+91 (0674) 289-STWAPY</p>
              <span className="text-[10px] text-slate-400 block mt-1">
                Mon–Sat: 9:00 AM – 8:00 PM IST
              </span>
            </div>
          </div>
        </div>

        {/* FAQ Accordion */}
        <HelpClient faqs={FAQS} />
      </div>
    </div>
  );
}
