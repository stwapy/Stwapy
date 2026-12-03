'use client';

export const dynamic = 'force-dynamic';

import React from 'react';
import Link from 'next/link';
import {
  CreditCard,
  ArrowLeft,
  ShieldAlert,
  Sparkles,
  MessageCircle,
} from 'lucide-react';

export default function RefundsPage() {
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
          <span className="text-xs text-rose-700 bg-rose-50 border border-rose-200 px-3 py-1 rounded-full font-semibold">
            Non-Refundable Business Policy
          </span>
        </div>

        <h1 className="text-2xl font-black text-slate-900 mb-1">Fees, Sponsored Boosts & Refund Policy</h1>
        <p className="text-xs text-slate-500 mb-6">
          Clear business rules for Listing Fees, Sponsored Boosts, and Peer-to-Peer Campus Meetups
        </p>

        <div className="space-y-4">
          <div className="bg-white rounded-3xl p-6 border border-rose-200/80 shadow-xs space-y-3">
            <div className="flex items-center gap-2 text-rose-700 font-bold text-sm">
              <ShieldAlert className="w-4 h-4" />
              All Listing Fees & Sponsored Boosts Are 100% Non-Refundable
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Platform listing fees (calculated dynamically by your item&apos;s price range) and Sponsored Product Boost upgrades
              (<strong>24 Hours — ₹9</strong>, <strong>3 Days — ₹19</strong>, <strong>5 Days — ₹39</strong>) take effect immediately upon payment
              and are <strong>strictly non-refundable</strong> under all circumstances, including early item sale or manual removal.
            </p>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-3">
            <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
              <Sparkles className="w-4 h-4 text-amber-500" />
              Sponsored Boost Plans Overview
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                <p className="text-xs font-bold text-slate-900">24 Hours Boost</p>
                <p className="text-lg font-black text-purple-800 mt-0.5">₹9</p>
                <p className="text-[11px] text-rose-600 font-semibold mt-1">Non-Refundable</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                <p className="text-xs font-bold text-slate-900">3 Days Boost</p>
                <p className="text-lg font-black text-purple-800 mt-0.5">₹19</p>
                <p className="text-[11px] text-rose-600 font-semibold mt-1">Non-Refundable</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                <p className="text-xs font-bold text-slate-900">5 Days Boost</p>
                <p className="text-lg font-black text-purple-800 mt-0.5">₹39</p>
                <p className="text-[11px] text-rose-600 font-semibold mt-1">Non-Refundable</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-3">
            <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
              <CreditCard className="w-4 h-4 text-purple-700" />
              Peer-to-Peer Item Payments (No Online Escrow / No Delivery)
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Stwapy does not collect item purchase payments, process courier deliveries, or issue item refunds between buyers and sellers.
              Always contact the seller via Direct Chat or Direct Phone and inspect the item in person at your campus meetup before paying.
            </p>
            <div className="pt-2">
              <Link
                href="/dashboard?tab=messages"
                className="inline-flex items-center gap-1.5 bg-purple-800 hover:bg-purple-900 text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                Go to Direct Chats
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
