'use client';

export const dynamic = 'force-dynamic';

import React from 'react';
import Link from 'next/link';
import { MessageCircle, Phone, ArrowLeft, ShieldCheck } from 'lucide-react';

export default function CartPage() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16 bg-slate-50">
      <div className="max-w-lg w-full bg-white rounded-3xl border border-slate-200 p-8 text-center space-y-5 shadow-xs">
        <div className="w-14 h-14 rounded-2xl bg-[#F1EAFE] text-[#5423A5] flex items-center justify-center mx-auto">
          <MessageCircle className="w-7 h-7" />
        </div>
        <div className="space-y-2">
          <h1 className="text-xl font-black text-slate-900">Direct Contact Marketplace (No Delivery Cart)</h1>
          <p className="text-xs text-slate-600 leading-relaxed">
            Stwapy does not provide courier delivery or online cart checkout. Browse listings and contact student sellers directly using <strong>In-App Chat</strong> or <strong>Direct Phone Call</strong> to inspect and buy on campus.
          </p>
        </div>
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl text-[11px] text-emerald-800 flex items-center gap-2 text-left">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Inspect the product in person at a public campus spot and pay the seller directly.</span>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#5423A5] text-white text-xs font-bold hover:bg-[#35105F]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Browse Marketplace</span>
          </Link>
          <Link
            href="/dashboard?tab=messages"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#FF7900] text-white text-xs font-bold hover:bg-[#D96500]"
          >
            <Phone className="w-4 h-4" />
            <span>Open My Chats</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
