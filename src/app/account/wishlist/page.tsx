'use client';

export const dynamic = 'force-dynamic';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { api, Listing } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import {
  Heart,
  Trash2,
  ArrowLeft,
  MessageCircle,
  Sparkles,
  Loader2,
} from 'lucide-react';

export default function WishlistPage() {
  const { user } = useAuth();
  const [wishlistItems, setWishlistItems] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!user) {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const items = await api.getFavorites();
        setWishlistItems(Array.isArray(items) ? items : []);
      } catch {
        setWishlistItems([]);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user]);

  const removeItem = async (id: string) => {
    try {
      await api.toggleFavorite(id);
      setWishlistItems((prev) => prev.filter((i) => i.id !== id));
    } catch {
      // ignore
    }
  };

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
          <span className="text-xs font-semibold text-slate-500">{wishlistItems.length} items saved</span>
        </div>

        <h1 className="text-2xl font-black text-slate-900 mb-1">My Saved Wishlist</h1>
        <p className="text-xs text-slate-500 mb-6">
          Save campus products to contact the seller later via Direct Chat or Phone
        </p>

        {loading ? (
          <div className="bg-white rounded-3xl p-12 border border-slate-200 text-center flex items-center justify-center gap-2 text-slate-500 text-xs font-semibold">
            <Loader2 className="w-4 h-4 animate-spin" />
            Loading saved listings...
          </div>
        ) : !user ? (
          <div className="bg-white rounded-3xl p-12 border border-slate-200 text-center">
            <Heart className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h2 className="text-base font-bold text-slate-800">Sign in to view your saved wishlist</h2>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-6">
              Your saved products are linked to your verified Stwapy account.
            </p>
            <Link
              href="/login"
              className="bg-purple-800 text-white text-xs font-bold px-6 py-2.5 rounded-xl hover:bg-purple-900 shadow-xs"
            >
              Sign In
            </Link>
          </div>
        ) : wishlistItems.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 border border-slate-200 text-center">
            <Heart className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h2 className="text-base font-bold text-slate-800">Your wishlist is empty</h2>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-6">
              Tap the heart icon on any campus textbook or gear to save it here for later.
            </p>
            <Link
              href="/"
              className="bg-purple-800 text-white text-xs font-bold px-6 py-2.5 rounded-xl hover:bg-purple-900 shadow-xs"
            >
              Explore Marketplace
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {wishlistItems.map((item) => (
              <div
                key={item.id}
                className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between"
              >
                <div className="flex gap-4">
                  <img
                    src={typeof item.images?.[0] === 'string' ? item.images[0] : item.images?.[0]?.url || '/placeholder.png'}
                    alt={item.title}
                    className="w-20 h-20 rounded-xl object-cover bg-slate-100 flex-shrink-0"
                  />
                  <div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {item.isSponsored && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                          <Sparkles className="w-2.5 h-2.5" />
                          Sponsored
                        </span>
                      )}
                    </div>
                    <h3 className="text-xs font-bold text-slate-900 line-clamp-2 mt-1">{item.title}</h3>
                    <p className="text-[11px] text-purple-700 font-semibold mt-1">
                      {item.institutionName || item.district || 'Campus Meetup'}
                    </p>
                    <p className="text-base font-black text-slate-900 mt-2">
                      ₹{Number(item.price || 0).toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 pt-4 mt-4 border-t border-slate-100">
                  <button
                    onClick={() => removeItem(item.id)}
                    className="text-slate-400 hover:text-rose-600 transition-colors p-1"
                    title="Remove from wishlist"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <Link
                    href={`/listing/${item.id}`}
                    className="inline-flex items-center gap-1.5 bg-purple-800 hover:bg-purple-900 text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    Contact Seller
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
