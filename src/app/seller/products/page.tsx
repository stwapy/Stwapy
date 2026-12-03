'use client';

export const dynamic = 'force-dynamic';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { api, Listing } from '@/lib/api';
import { Plus, Trash2, Eye, Search, Sparkles, Package } from 'lucide-react';

export default function SellerProductsPage() {
  const [products, setProducts] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.getMyListings()
      .then(setProducts)
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this listing?')) return;
    try {
      await api.deleteListing(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch (err: any) {
      alert(err?.message || 'Failed to delete listing');
    }
  };

  const filtered = products.filter((p) =>
    !search.trim() || p.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Manage Products &amp; Boosts</h1>
          <p className="text-xs text-slate-500 mt-0.5">Your real published listings in the campus marketplace</p>
        </div>

        <Link
          href="/post"
          className="inline-flex items-center gap-2 bg-[#5423A5] hover:bg-[#35105F] text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-xs transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add New Product
        </Link>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between gap-4">
          <div className="relative flex-1 max-w-xs">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search your listings..."
              className="w-full bg-slate-50 pl-9 pr-3 py-1.5 rounded-xl text-xs border border-slate-200 focus:outline-none"
            />
          </div>
          <span className="text-xs text-slate-500 font-semibold">{filtered.length} Listings</span>
        </div>

        {loading ? (
          <div className="p-10 text-center text-xs text-slate-400">Loading your listings...</div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <Package className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="text-xs text-slate-500">No listings found. Post an item to get started.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[10px]">
                  <th className="p-4">Product</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Price</th>
                  <th className="p-4">Sponsored</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-4 flex items-center gap-3">
                      {item.images?.[0]?.url && (
                        <img src={item.images[0].url} alt={item.title} className="w-12 h-12 rounded-lg object-cover bg-slate-100" />
                      )}
                      <div>
                        <h4 className="font-bold text-slate-900 line-clamp-1">{item.title}</h4>
                        <span className="text-[10px] text-slate-400 font-mono">ID: {item.id}</span>
                      </div>
                    </td>
                    <td className="p-4 font-medium text-slate-700">{item.categoryName}</td>
                    <td className="p-4 font-bold text-slate-900">₹{item.price.toLocaleString('en-IN')}</td>
                    <td className="p-4">
                      {item.isSponsored ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold text-[10px]">
                          <Sparkles className="w-3 h-3" /> {item.boostPlanLabel || 'Sponsored'}
                        </span>
                      ) : (
                        <Link href="/dashboard" className="text-[11px] font-bold text-[#FF7900] hover:underline">
                          Boost from ₹9 →
                        </Link>
                      )}
                    </td>
                    <td className="p-4">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold text-[10px] border border-emerald-200">
                        {item.status}
                      </span>
                    </td>
                    <td className="p-4 text-right space-x-2">
                      <Link href={`/listing/${item.id}`} className="inline-flex items-center text-slate-500 hover:text-[#5423A5]">
                        <Eye className="w-4 h-4" />
                      </Link>
                      <button onClick={() => handleDelete(item.id)} className="inline-flex items-center text-slate-400 hover:text-rose-600 cursor-pointer">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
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
