'use client';

export const dynamic = 'force-dynamic';

import React from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ShieldCheck,
  MessageCircle,
  Phone,
  MapPin,
} from 'lucide-react';

export default function ReturnsPage() {
  return (
    <div className="min-h-screen bg-slate-50/70 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <Link
            href="/account"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-purple-800 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Account
          </Link>
          <span className="text-xs text-purple-700 bg-purple-50 border border-purple-200 px-3 py-1 rounded-full font-semibold">
            Direct Peer-to-Peer Model
          </span>
        </div>

        <h1 className="text-2xl font-black text-slate-900 mb-1">In-Person Inspection & Meetup Policy</h1>
        <p className="text-xs text-slate-500 mb-6">
          Stwapy connects campus buyers and sellers directly — there is no delivery service or courier return flow
        </p>

        <div className="bg-white rounded-3xl p-8 border border-slate-200/80 shadow-xs space-y-5">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-bold text-slate-900">Inspect Before You Buy on Campus</h2>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Because Stwapy does not provide shipping, delivery, or reverse pickup, all item checks must happen face-to-face during your campus meetup.
                Once a peer-to-peer handover is completed in person, returns or refunds are not handled by Stwapy.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
              <MessageCircle className="w-4 h-4 text-purple-700 mb-2" />
              <p className="text-xs font-bold text-slate-900">1. Chat Directly</p>
              <p className="text-[11px] text-slate-600 mt-1">Ask for additional details or negotiate price directly in Stwapy Chat.</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
              <Phone className="w-4 h-4 text-purple-700 mb-2" />
              <p className="text-xs font-bold text-slate-900">2. Call Seller Directly</p>
              <p className="text-[11px] text-slate-600 mt-1">Use the seller&apos;s verified phone number on any listing to coordinate fast.</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
              <MapPin className="w-4 h-4 text-purple-700 mb-2" />
              <p className="text-xs font-bold text-slate-900">3. Meet & Inspect</p>
              <p className="text-[11px] text-slate-600 mt-1">Meet at a public campus spot in daylight, verify the item condition, then pay.</p>
            </div>
          </div>

          <div className="pt-2">
            <Link
              href="/return-policy"
              className="text-xs font-bold text-purple-700 hover:underline"
            >
              Read Full Non-Refundable Fee & Direct Meetup Policy →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
