'use client';

export const dynamic = 'force-dynamic';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { api, Listing, Conversation } from '@/lib/api';
import {
  Package,
  MessageSquare,
  Eye,
  Plus,
  Sparkles,
  Zap,
  ChevronRight,
} from 'lucide-react';

export default function SellerDashboardPage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.getMyListings().catch(() => []),
      api.getConversations().catch(() => []),
    ])
      .then(([l, c]) => {
        setListings(l);
        setConversations(c);
      })
      .finally(() => setLoading(false));
  }, []);

  const activeListings = listings.filter((l) => l.status === 'ACTIVE');
  const sponsoredCount = activeListings.filter(
    (l) => l.isSponsored && (!l.boostExpiresAt || new Date(l.boostExpiresAt).getTime() > Date.now())
  ).length;
  const totalViews = listings.reduce((sum, l) => sum + (l.viewCount || 0), 0);

  const stats = [
    { label: 'Active Listings', value: `${activeListings.length}`, change: `${listings.length} total posted`, icon: Package, color: 'text-purple-700 bg-purple-50' },
    { label: 'Sponsored / Boosted', value: `${sponsoredCount}`, change: '24h ₹9 • 3d ₹19 • 5d ₹39', icon: Sparkles, color: 'text-amber-700 bg-amber-50' },
    { label: 'Buyer Inquiries (Chats)', value: `${conversations.length}`, change: 'Direct chat & phone', icon: MessageSquare, color: 'text-emerald-700 bg-emerald-50' },
    { label: 'Total Listing Views', value: `${totalViews}`, change: 'Real campus views', icon: Eye, color: 'text-blue-700 bg-blue-50' },
  ];

  return (
    <div className="space-y-8 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Seller Dashboard</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage your real listings, Sponsored Boosts, and direct buyer inquiries
          </p>
        </div>

        <Link
          href="/post"
          className="inline-flex items-center gap-2 bg-[#5423A5] hover:bg-[#35105F] text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-xs transition-colors"
        >
          <Plus className="w-4 h-4" />
          Post New Listing
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div key={idx} className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-slate-500">{stat.label}</span>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${stat.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-black text-slate-900">{loading ? '...' : stat.value}</div>
              <span className="text-[11px] font-semibold text-slate-500 mt-1 block">{stat.change}</span>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">Recent Buyer Chats</h2>
            <p className="text-xs text-slate-500">Direct peer-to-peer messages (no delivery middlemen)</p>
          </div>
          <Link href="/dashboard?tab=messages" className="text-xs font-bold text-[#5423A5] hover:underline flex items-center gap-1">
            Open Chats <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {conversations.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500">
            No buyer messages yet. Boost a listing from <Link href="/dashboard" className="text-[#5423A5] font-bold underline">My Listings</Link> to reach more students!
          </div>
        ) : (
          <div className="space-y-3">
            {conversations.slice(0, 5).map((conv) => (
              <Link
                key={conv.id}
                href="/dashboard?tab=messages"
                className="p-4 rounded-2xl border border-slate-200/70 hover:border-[#5423A5]/40 transition-all flex items-center justify-between gap-4 block"
              >
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">{conv.listingTitle}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    From: {conv.buyerName} {conv.buyerPhone ? `• ${conv.buyerPhone}` : ''}
                  </p>
                  {conv.lastMessageSnippet && (
                    <p className="text-xs text-slate-400 mt-1 line-clamp-1">{conv.lastMessageSnippet}</p>
                  )}
                </div>
                <span className="text-xs font-black text-[#5423A5] shrink-0">₹{conv.listingPrice}</span>
              </Link>
            ))}
          </div>
        )}
      </div>

      <div className="p-5 rounded-2xl bg-[#FFF7ED] border border-[#FF7900]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase text-[#D96500]">
            <Zap className="w-3.5 h-3.5" /> Sponsored Boost Business Model (Non-Refundable)
          </span>
          <p className="text-xs text-slate-700">
            Boost any listing for <strong>24 Hours (₹9)</strong>, <strong>3 Days (₹19)</strong>, or <strong>5 Days (₹39)</strong> to pin it at the top of the campus feed.
          </p>
        </div>
        <Link
          href="/dashboard"
          className="px-4 py-2.5 rounded-xl bg-[#FF7900] hover:bg-[#D96500] text-white text-xs font-bold shrink-0 text-center"
        >
          Manage &amp; Boost Listings
        </Link>
      </div>
    </div>
  );
}
