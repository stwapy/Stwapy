'use client';

export const dynamic = 'force-dynamic';

import React from 'react';
import { ShieldAlert } from 'lucide-react';

export default function SellerReturnsPage() {
  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-black text-slate-900">Non-Refundable Fee &amp; Peer Meetup Policy</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Stwapy does not manage delivery or returns — all item sales happen directly between students.
        </p>
      </div>

      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-3">
        <div className="flex items-center gap-2 text-rose-700 font-bold text-sm">
          <ShieldAlert className="w-5 h-5" />
          <span>Listing Fees &amp; Sponsored Boosts are Strictly Non-Refundable</span>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed">
          Price-range listing fees and Sponsored Boost plans (24 Hours ₹9, 3 Days ₹19, 5 Days ₹39) are non-refundable once activated. Buyers inspect items in person during campus meetup before paying you directly.
        </p>
      </div>
    </div>
  );
}
