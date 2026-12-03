'use client';

export const dynamic = 'force-dynamic';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { api, Conversation } from '@/lib/api';
import { MessageSquare, Phone, ArrowRight } from 'lucide-react';

export default function SellerOrdersPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getConversations()
      .then(setConversations)
      .catch(() => setConversations([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <h1 className="text-2xl font-black text-slate-900">Buyer Inquiries &amp; Direct Contact</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          No delivery orders — buyers contact you directly via in-app chat or phone call.
        </p>
      </div>

      {loading ? (
        <div className="p-10 text-center text-xs text-slate-400">Loading inquiries...</div>
      ) : conversations.length === 0 ? (
        <div className="bg-white p-10 rounded-3xl border border-dashed border-slate-300 text-center space-y-3">
          <MessageSquare className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-sm font-bold text-slate-900">No buyer inquiries yet</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            When interested students chat with you about your listings, their conversations will appear here.
          </p>
          <Link
            href="/dashboard?tab=messages"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#5423A5] text-white text-xs font-bold"
          >
            <span>Open Direct Chats</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {conversations.map((c) => (
            <div key={c.id} className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">{c.listingTitle}</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Buyer: <strong>{c.buyerName}</strong> • ₹{c.listingPrice.toLocaleString('en-IN')}
                </p>
                {c.lastMessageSnippet && (
                  <p className="text-xs text-slate-400 mt-1">{c.lastMessageSnippet}</p>
                )}
              </div>
              <div className="flex items-center gap-2">
                {c.buyerPhone && (
                  <a
                    href={`tel:${c.buyerPhone}`}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#FFF0E2] text-[#D96500] text-xs font-bold"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>{c.buyerPhone}</span>
                  </a>
                )}
                <Link
                  href="/dashboard?tab=messages"
                  className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-[#5423A5] text-white text-xs font-bold"
                >
                  <span>Reply in Chat</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
