'use client';

export const dynamic = 'force-dynamic';

import React, { useEffect, useState } from 'react';
import { api, Listing } from '@/lib/api';
import { IndianRupee, Sparkles, ShieldAlert } from 'lucide-react';

export default function SellerEarningsPage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getMyListings()
      .then(setListings)
      .catch(() => setListings([]))
      .finally(() => setLoading(false));
  }, []);

  const totalListingFeesPaid = listings.reduce((sum, l) => sum + (l.listingFeePaid || 0), 0);
  const totalBoostSpend = listings.reduce((sum, l) => sum + (l.boostAmountPaid || 0), 0);

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <h1 className="text-2xl font-black text-slate-900">Listing Fees &amp; Boost Spend</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Buyers pay you directly on campus meetup. Track your non-refundable listing &amp; boost payments here.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-2xs">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Listing Fees Paid</span>
          <div className="text-3xl font-black mt-2 text-slate-900">
            {loading ? '...' : `₹${totalListingFeesPaid.toLocaleString('en-IN')}`}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Price-range tier fees (Non-Refundable)</p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-2xs">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Sponsored Boost Spend</span>
          <div className="text-3xl font-black mt-2 text-[#FF7900] flex items-center gap-1.5">
            <Sparkles className="w-6 h-6" />
            <span>{loading ? '...' : `₹${totalBoostSpend.toLocaleString('en-IN')}`}</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">24h ₹9 • 3 days ₹19 • 5 days ₹39 (Non-Refundable)</p>
        </div>

        <div className="bg-rose-50 p-6 rounded-3xl border border-rose-200">
          <div className="flex items-center gap-1.5 text-xs font-bold text-rose-800">
            <ShieldAlert className="w-4 h-4" />
            <span>Non-Refundable Business Policy</span>
          </div>
          <p className="text-xs text-rose-900 mt-2 leading-relaxed">
            All listing fees and Sponsored Boost charges are strictly non-refundable once published or activated.
          </p>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">Listing Fee &amp; Boost Breakdown</h2>
        </div>

        {listings.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-400">
            No listing or boost payments recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                  <th className="p-4">Listing</th>
                  <th className="p-4">Asking Price</th>
                  <th className="p-4">Fee Tier</th>
                  <th className="p-4">Listing Fee</th>
                  <th className="p-4">Boost Paid</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {listings.map((l) => (
                  <tr key={l.id}>
                    <td className="p-4 font-bold text-slate-900">{l.title}</td>
                    <td className="p-4 text-slate-700">₹{l.price.toLocaleString('en-IN')}</td>
                    <td className="p-4 text-slate-600">{l.listingFeeSlabName || 'Standard'}</td>
                    <td className="p-4 font-bold text-[#5423A5]">₹{(l.listingFeePaid || 0).toLocaleString('en-IN')}</td>
                    <td className="p-4 font-bold text-[#FF7900]">₹{(l.boostAmountPaid || 0).toLocaleString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
