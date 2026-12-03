'use client';

export const dynamic = 'force-dynamic';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { api, Conversation } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import {
  MessageCircle,
  ChevronRight,
  Phone,
  ArrowRight,
  MapPin,
  Loader2,
} from 'lucide-react';

export default function DirectMeetupHistoryPage() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!user) {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const res = await api.getConversations();
        setConversations(Array.isArray(res) ? res : []);
      } catch {
        setConversations([]);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user]);

  return (
    <div className="min-h-screen bg-slate-50/70 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <nav className="flex items-center gap-2 text-xs text-slate-500 mb-6 font-medium">
          <Link href="/" className="hover:text-purple-700">Home</Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <Link href="/account" className="hover:text-purple-700">Account</Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-slate-900 font-bold">Direct Chats & Meetups</span>
        </nav>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-black text-slate-900">Direct Chats & Campus Meetups</h1>
            <p className="text-xs text-slate-500 mt-1">
              Stwapy has no delivery service — all deals are coordinated directly via Chat or Phone
            </p>
          </div>
          <Link
            href="/dashboard?tab=messages"
            className="inline-flex items-center gap-1.5 bg-purple-800 hover:bg-purple-900 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-xs transition-colors"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            Open Chat Inbox
          </Link>
        </div>

        {loading ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center flex items-center justify-center gap-2 text-xs font-semibold text-slate-500">
            <Loader2 className="w-4 h-4 animate-spin" />
            Loading your direct conversations...
          </div>
        ) : conversations.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center">
            <MessageCircle className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h2 className="text-base font-bold text-slate-800">No active buyer/seller conversations yet</h2>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-6">
              Browse campus listings and message or call sellers directly to arrange a safe public meetup.
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 bg-purple-800 text-white text-xs font-bold px-6 py-2.5 rounded-xl hover:bg-purple-900 shadow-xs"
            >
              Browse Campus Marketplace
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {conversations.map((conv) => (
              <div
                key={conv.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{conv.listingTitle || 'Campus Listing'}</h3>
                  <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-2 flex-wrap">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      Direct Campus Meetup
                    </span>
                    {conv.sellerPhone && (
                      <a href={`tel:${conv.sellerPhone}`} className="inline-flex items-center gap-1 text-emerald-700 font-semibold hover:underline">
                        <Phone className="w-3 h-3" />
                        {conv.sellerPhone}
                      </a>
                    )}
                  </p>
                </div>
                <Link
                  href={`/dashboard?tab=messages&chat=${conv.id}`}
                  className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2 rounded-xl"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  Continue Chat
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
