'use client';

export const dynamic = 'force-dynamic';

import React from 'react';
import Link from 'next/link';
import { MessageCircle, ArrowLeft, ShieldCheck } from 'lucide-react';

export default function CheckoutPage() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16 bg-slate-50">
      <div className="max-w-lg w-full bg-white rounded-3xl border border-slate-200 p-8 text-center space-y-5 shadow-xs">
        <div className="w-14 h-14 rounded-2xl bg-[#FFF0E2] text-[#FF7900] flex items-center justify-center mx-auto">
          <MessageCircle className="w-7 h-7" />
        </div>
        <div className="space-y-2">
          <h1 className="text-xl font-black text-slate-900">No Delivery or Online Checkout</h1>
          <p className="text-xs text-slate-600 leading-relaxed">
            Stwapy connects students directly. Open any product listing to chat with the seller or call their direct phone number to arrange a campus meetup.
          </p>
        </div>
        <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-2xl text-[11px] text-indigo-900 flex items-center gap-2 text-left">
          <ShieldCheck className="w-4 h-4 text-[#5423A5] shrink-0" />
          <span>Zero delivery fees. Zero middlemen. Inspect before paying directly.</span>
        </div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-[#5423A5] text-white text-xs font-bold hover:bg-[#35105F]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Campus Marketplace</span>
        </Link>
      </div>
    </div>
  );
}
