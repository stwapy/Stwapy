'use client';

export const dynamic = 'force-dynamic';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import {
  MapPin,
  Plus,
  Trash2,
  CheckCircle2,
  ArrowLeft,
  Building2,
} from 'lucide-react';

interface MeetupSpot {
  id: string;
  label: string;
  phone: string;
  institution: string;
  meetingPoint: string;
  district: string;
  isDefault: boolean;
}

const STORAGE_KEY = 'stwapy_saved_meetup_spots_v1';

export default function MeetupSpotsPage() {
  const { user } = useAuth();
  const [spots, setSpots] = useState<MeetupSpot[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [label, setLabel] = useState('');
  const [phone, setPhone] = useState('');
  const [institution, setInstitution] = useState('');
  const [meetingPoint, setMeetingPoint] = useState('');
  const [district, setDistrict] = useState('Khordha');

  useEffect(() => {
    try {
      const key = `${STORAGE_KEY}_${user?.id || 'guest'}`;
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setSpots(parsed);
      }
    } catch {
      // ignore storage errors
    }
  }, [user?.id]);

  const persistSpots = (next: MeetupSpot[]) => {
    setSpots(next);
    try {
      const key = `${STORAGE_KEY}_${user?.id || 'guest'}`;
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const handleAddSpot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim() || !meetingPoint.trim()) return;

    const newSpot: MeetupSpot = {
      id: `spot-${Date.now()}`,
      label: label.trim(),
      phone: phone.trim() || user?.phone || '',
      institution: institution.trim() || 'Campus',
      meetingPoint: meetingPoint.trim(),
      district: district.trim() || 'Odisha',
      isDefault: spots.length === 0,
    };

    persistSpots([newSpot, ...spots]);
    setShowAddForm(false);
    setLabel('');
    setPhone('');
    setInstitution('');
    setMeetingPoint('');
  };

  const setDefault = (id: string) => {
    persistSpots(spots.map((s) => ({ ...s, isDefault: s.id === id })));
  };

  const removeSpot = (id: string) => {
    persistSpots(spots.filter((s) => s.id !== id));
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
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="bg-purple-800 hover:bg-purple-900 text-white text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-1.5 shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Meetup Spot
          </button>
        </div>

        <h1 className="text-2xl font-black text-slate-900 mb-1">Saved Campus Meetup Spots</h1>
        <p className="text-xs text-slate-500 mb-6">
          Stwapy has no delivery or shipping service — save preferred safe public spots inside your campus to meet buyers or sellers directly.
        </p>

        {showAddForm && (
          <form onSubmit={handleAddSpot} className="bg-white rounded-3xl p-6 border border-purple-200 shadow-sm mb-8 space-y-4">
            <h2 className="text-sm font-bold text-slate-900">Save Preferred Campus Meetup Spot</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">Spot Label</label>
                <input
                  required
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  placeholder="e.g. Central Library Gate"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-purple-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">Contact Phone (Optional)</label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 XXXXX XXXXX"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-purple-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">Institution / College Name</label>
                <input
                  required
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  placeholder="e.g. KIIT University / CET / Ravenshaw"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-purple-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">District</label>
                <input
                  required
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  placeholder="e.g. Khordha, Cuttack"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-purple-500 outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-bold text-slate-500 mb-1">Exact Campus Landmark / Gate</label>
                <input
                  required
                  value={meetingPoint}
                  onChange={(e) => setMeetingPoint(e.target.value)}
                  placeholder="e.g. Main Food Court Entrance, Gate 2 Security Desk"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-purple-500 outline-none"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-500 hover:text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-purple-800 hover:bg-purple-900 text-white text-xs font-bold px-5 py-2 rounded-xl"
              >
                Save Meetup Spot
              </button>
            </div>
          </form>
        )}

        {spots.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 border border-slate-200 text-center">
            <MapPin className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h2 className="text-base font-bold text-slate-800">No saved meetup spots yet</h2>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-5">
              Save safe daytime public meetup points on your campus to share quickly during chat or phone coordination.
            </p>
            <button
              onClick={() => setShowAddForm(true)}
              className="bg-purple-800 text-white text-xs font-bold px-6 py-2.5 rounded-xl hover:bg-purple-900 shadow-xs"
            >
              Add First Meetup Spot
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {spots.map((spot) => (
              <div
                key={spot.id}
                className={`bg-white p-5 rounded-2xl border transition-all flex flex-col justify-between ${
                  spot.isDefault ? 'border-purple-600 ring-1 ring-purple-100 shadow-sm' : 'border-slate-200/80 shadow-2xs'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-sm">{spot.label}</span>
                      {spot.isDefault && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-800 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          Default Spot
                        </span>
                      )}
                    </div>
                    <button
                      onClick={() => removeSpot(spot.id)}
                      className="text-slate-400 hover:text-rose-600 transition-colors p-1"
                      title="Delete spot"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-xs font-semibold text-purple-800 flex items-center gap-1 mb-1">
                    <Building2 className="w-3.5 h-3.5" />
                    {spot.institution}
                  </p>
                  <p className="text-xs text-slate-700 font-medium">{spot.meetingPoint}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{spot.district}, Odisha</p>
                  {spot.phone && (
                    <p className="text-xs text-slate-700 font-semibold mt-2">Phone: {spot.phone}</p>
                  )}
                </div>

                {!spot.isDefault && (
                  <div className="pt-4 mt-4 border-t border-slate-100">
                    <button
                      onClick={() => setDefault(spot.id)}
                      className="text-xs font-bold text-purple-700 hover:text-purple-900"
                    >
                      Set as Default Meetup Spot
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
