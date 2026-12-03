'use client';

export const dynamic = 'force-dynamic';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { api, Listing, Conversation, Message, BoostPlan, validateNegotiationMessage } from '@/lib/api';
import { uploadToCloudinary } from '@/lib/cloudinary';
import ProductCard from '@/components/marketplace/ProductCard';
import {
  Grid,
  MessageSquare,
  Heart,
  ShieldCheck,
  PlusCircle,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Send,
  Trash2,
  ExternalLink,
  Upload,
  Camera,
  Image as ImageIcon,
  RefreshCw,
  Home,
  Zap,
  Sparkles,
  Phone,
  X,
} from 'lucide-react';
import Link from 'next/link';

function DashboardContent() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTab = searchParams.get('tab') || 'listings';

  const [activeTab, setActiveTab] = useState<string>(initialTab);

  // Data states
  const [myListings, setMyListings] = useState<Listing[]>([]);
  const [favorites, setFavorites] = useState<Listing[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConvId, setSelectedConvId] = useState<string>('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMsgContent, setNewMsgContent] = useState<string>('');
  const [chatValidationError, setChatValidationError] = useState<string>('');
  const [sendingMsg, setSendingMsg] = useState<boolean>(false);

  // Sponsored Boost Modal state (24hr ₹9, 3d ₹19, 5d ₹39 — Non-Refundable)
  const [boostPlans, setBoostPlans] = useState<BoostPlan[]>([]);
  const [boostTargetListing, setBoostTargetListing] = useState<Listing | null>(null);
  const [selectedBoostPlanId, setSelectedBoostPlanId] = useState<string>('boost_24h');
  const [boostPaymentMethod, setBoostPaymentMethod] = useState<'UPI' | 'CARD'>('UPI');
  const [boostNonRefundableAccepted, setBoostNonRefundableAccepted] = useState<boolean>(false);
  const [boosting, setBoosting] = useState<boolean>(false);
  const [boostSuccessTxn, setBoostSuccessTxn] = useState<any | null>(null);

  // Verification state
  const [verifStatus, setVerifStatus] = useState<string>('UNVERIFIED');
  const [instName, setInstName] = useState<string>('');
  const [enrollmentNo, setEnrollmentNo] = useState<string>('');
  const [idCardUrl, setIdCardUrl] = useState<string>('');
  const [uploadingIdCard, setUploadingIdCard] = useState<boolean>(false);
  const [submittingVerif, setSubmittingVerif] = useState<boolean>(false);
  const [verifFeedback, setVerifFeedback] = useState<string>('');
  const [isReuploading, setIsReuploading] = useState<boolean>(false);

  // Sync verification fields from active user
  useEffect(() => {
    if (user) {
      if (user.collegeName && !instName) setInstName(user.collegeName);
      if (user.collegeIdNumber && !enrollmentNo) setEnrollmentNo(user.collegeIdNumber);
      if (user.idCardImageUrl && !idCardUrl) setIdCardUrl(user.idCardImageUrl);
      if (user.verificationStatus) setVerifStatus(user.verificationStatus);
    }
  }, [user]);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/auth/login?redirect=/dashboard');
    }
  }, [user, isLoading, router]);

  // Load Tab Data
  useEffect(() => {
    if (!user) return;

    if (activeTab === 'listings') {
      api.getMyListings().then(setMyListings).catch(console.error);
    } else if (activeTab === 'favorites') {
      api.getFavorites().then(setFavorites).catch(console.error);
    } else if (activeTab === 'messages') {
      api.getConversations().then((convs) => {
        setConversations(convs);
        if (convs.length > 0 && !selectedConvId) {
          setSelectedConvId(convs[0].id);
        }
      }).catch(console.error);
    } else if (activeTab === 'verification') {
      api.getVerificationStatus().then((res) => {
        setVerifStatus(res.verificationStatus);
        if (res.profile?.institutionName) setInstName(res.profile.institutionName);
        if (res.profile?.enrollmentNumber) setEnrollmentNo(res.profile.enrollmentNumber);
      }).catch(console.error);
    }
  }, [user, activeTab, selectedConvId]);

  // Load messages when conversation selected
  useEffect(() => {
    if (selectedConvId) {
      api.getMessages(selectedConvId).then(setMessages).catch(console.error);
    }
  }, [selectedConvId]);

  const handleStatusChange = async (listingId: string, status: string) => {
    try {
      await api.updateListingStatus(listingId, status);
      setMyListings(myListings.map((l) => (l.id === listingId ? { ...l, status: status as any } : l)));
    } catch (err: any) {
      alert(err?.message || 'Failed to update status');
    }
  };

  const handleDeleteListing = async (listingId: string) => {
    if (!confirm('Are you sure you want to delete this listing?')) return;
    try {
      await api.deleteListing(listingId);
      setMyListings(myListings.filter((l) => l.id !== listingId));
    } catch (err: any) {
      alert(err?.message || 'Failed to delete listing');
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMsgContent.trim() || !selectedConvId) return;

    // Strict validation: No Instagram, email, phone, or external IDs
    const validation = validateNegotiationMessage(newMsgContent.trim());
    if (!validation.isValid) {
      setChatValidationError(validation.error || 'Sharing contact info or social IDs is prohibited.');
      return;
    }
    setChatValidationError('');

    try {
      setSendingMsg(true);
      const res = await api.sendMessage({
        conversationId: selectedConvId,
        content: newMsgContent.trim(),
      });
      setMessages([...messages, res.message]);
      setNewMsgContent('');
    } catch (err: any) {
      alert(err?.message || 'Failed to send message');
    } finally {
      setSendingMsg(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        alert('Image size should be less than 10MB.');
        return;
      }
      try {
        setUploadingIdCard(true);
        const cdnUrl = await uploadToCloudinary(file, 'stwapy/verifications');
        setIdCardUrl(cdnUrl);
      } catch (err: any) {
        console.error('Cloudinary upload error', err);
        alert(err?.message || 'Failed to upload photo to Cloudinary.');
      } finally {
        setUploadingIdCard(false);
      }
    }
  };

  useEffect(() => {
    api.getBusinessConfig().then((cfg) => {
      if (cfg?.boostPlans) setBoostPlans(cfg.boostPlans);
    }).catch(() => {});
  }, []);

  const openBoostModal = (listing: Listing) => {
    setBoostTargetListing(listing);
    setSelectedBoostPlanId(boostPlans[0]?.id || 'boost_24h');
    setBoostNonRefundableAccepted(false);
    setBoostSuccessTxn(null);
  };

  const handleActivateBoost = async () => {
    if (!boostTargetListing || !boostNonRefundableAccepted) return;
    try {
      setBoosting(true);
      const res = await api.boostListing(boostTargetListing.id, {
        planId: selectedBoostPlanId,
        paymentMethod: boostPaymentMethod,
        nonRefundableAccepted: true,
      });
      setMyListings((prev) => prev.map((l) => (l.id === res.listing.id ? res.listing : l)));
      setBoostSuccessTxn(res.transaction);
    } catch (err: any) {
      alert(err?.message || 'Failed to activate Sponsored Boost');
    } finally {
      setBoosting(false);
    }
  };

  const handleSubmitVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!instName.trim() || !enrollmentNo.trim()) {
      alert('Please provide your Institution Name and Roll/Enrollment Number.');
      return;
    }
    if (!idCardUrl) {
      alert('Please upload a photo of your college ID card before submitting.');
      return;
    }

    try {
      setSubmittingVerif(true);

      let finalIdCardUrl = idCardUrl;
      if (idCardUrl && !idCardUrl.startsWith('http://') && !idCardUrl.startsWith('https://')) {
        finalIdCardUrl = await uploadToCloudinary(idCardUrl, 'stwapy/verifications');
      }

      await api.submitVerification({
        institutionName: instName.trim(),
        enrollmentNumber: enrollmentNo.trim(),
        idCardUrl: finalIdCardUrl,
      });

      // Dispatch to KYC sync for Central Super Admin Control Plane
      if (user) {
        try {
          await fetch('/api/kyc-sync', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              action: 'SUBMIT_KYC',
              payload: {
                studentName: user.fullName,
                email: user.email,
                phone: user.phone,
                alternatePhone: user.alternatePhone,
                address: user.address,
                college: instName.trim(),
                enrollmentNumber: enrollmentNo.trim(),
                idCardImageUrl: idCardUrl,
              },
            }),
          });
        } catch (syncErr) {
          console.warn('KYC sync dispatch failed:', syncErr);
        }
      }

      setVerifStatus('PENDING');
      setIsReuploading(false);
      setVerifFeedback('✓ ID Card photo submitted successfully! It is now under review by the Admin KYC desk.');
    } catch (err: any) {
      alert(err?.message || 'Verification submission failed');
    } finally {
      setSubmittingVerif(false);
    }
  };

  if (!user) return null;

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 py-8 space-y-6">
      {/* Header Profile Summary */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-200 text-indigo-700 font-black text-xl flex items-center justify-center">
            {user.fullName.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900">{user.fullName}</h1>
              {user.accountType === 'INSTITUTE_STUDENT' ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  <ShieldCheck className="w-3.5 h-3.5" /> Institute Verified
                </span>
              ) : user.verificationStatus === 'VERIFIED' ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  <ShieldCheck className="w-3.5 h-3.5" /> Verified Student
                </span>
              ) : user.verificationStatus === 'PENDING' ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                  <Clock className="w-3.5 h-3.5" /> Verification Pending
                </span>
              ) : user.accountType === 'NORMAL_USER' ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-700 bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-200">
                  👤 Normal User (Buyer Only)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                  Unverified
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              <span>{user.email}</span>
              {user.phone && <span> • {user.phone}</span>}
              {user.collegeName && <span className="font-medium text-[#5423A5]"> • {user.collegeName}</span>}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-bold bg-[#FF7900] text-white hover:bg-[#e06b00] shadow-md shadow-[#FF7900]/25 transition-all cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>Home / Buy Products</span>
          </Link>

          <Link
            href="/post"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-bold bg-[#5423A5] text-white hover:bg-[#35105F] shadow-md shadow-[#5423A5]/20 transition-all cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Post New Item</span>
          </Link>
        </div>
      </div>

      {/* Tabs Bar */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
        {[
          { id: 'listings', label: 'My Listings & Boosts', icon: Grid, count: myListings.length },
          { id: 'messages', label: 'Direct Chats', icon: MessageSquare, count: conversations.length },
          { id: 'favorites', label: 'Wishlist', icon: Heart, count: favorites.length },
          { id: 'verification', label: 'Student Verification', icon: ShieldCheck },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${isActive ? 'bg-white/20' : 'bg-slate-200'}`}>
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
        <Link
          href="/"
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-[#5423A5] bg-[#F1EAFE] hover:bg-[#ebdffe] transition-colors shrink-0 border border-[#5423A5]/20 ml-auto whitespace-nowrap cursor-pointer"
        >
          <Home className="w-3.5 h-3.5" />
          <span>Browse Marketplace →</span>
        </Link>
      </div>

      {/* Tab 1: My Listings & Sponsored Boosts */}
      {activeTab === 'listings' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Manage Your Products ({myListings.length})</h2>
              <p className="text-[11px] text-slate-500">
                Boost any active product to Sponsored placement (24h ₹9 • 3 days ₹19 • 5 days ₹39 — non-refundable).
              </p>
            </div>
          </div>

          {myListings.length === 0 ? (
            <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-12 text-center space-y-3">
              <Grid className="w-10 h-10 text-slate-300 mx-auto" />
              <h3 className="text-sm font-bold text-slate-900">You have no active listings yet</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Sell engineering textbooks, instruments, calculators, or bikes directly to other students.
              </p>
              <Link
                href="/post"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-[#5423A5] text-white"
              >
                <PlusCircle className="w-3.5 h-3.5" /> Post Your First Item
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {myListings.map((item) => {
                const isBoosted = Boolean(
                  item.isSponsored &&
                  (!item.boostExpiresAt || new Date(item.boostExpiresAt).getTime() > Date.now())
                );
                return (
                  <div
                    key={item.id}
                    className={`bg-white rounded-2xl border p-4 space-y-3 flex flex-col justify-between shadow-xs ${
                      isBoosted ? 'border-[#FF7900]/60 ring-1 ring-[#FF7900]/20' : 'border-slate-200'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                            item.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700' :
                            item.status === 'SOLD' ? 'bg-slate-100 text-slate-700' :
                            'bg-amber-50 text-amber-700'
                          }`}>
                            {item.status}
                          </span>
                          {isBoosted && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded bg-gradient-to-r from-[#FF7900] to-[#F59E0B] text-white uppercase">
                              <Sparkles className="w-2.5 h-2.5" /> Sponsored
                            </span>
                          )}
                        </div>
                        <span className="text-sm font-black text-slate-900">₹{item.price.toLocaleString('en-IN')}</span>
                      </div>

                      <Link href={`/listing/${item.id}`} className="font-bold text-xs text-slate-900 hover:text-[#5423A5] line-clamp-2 block">
                        {item.title}
                      </Link>

                      <p className="text-[11px] text-slate-400">
                        {item.institutionName} • {item.viewCount} views
                      </p>

                      {isBoosted && item.boostExpiresAt && (
                        <p className="text-[10px] font-semibold text-[#D96500] bg-[#FFF7ED] px-2.5 py-1 rounded-lg border border-[#FF7900]/20">
                          Sponsored until {new Date(item.boostExpiresAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                        </p>
                      )}
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-1.5">
                        {item.status === 'ACTIVE' && (
                          <button
                            type="button"
                            onClick={() => openBoostModal(item)}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-white bg-[#FF7900] hover:bg-[#D96500] px-2.5 py-1 rounded-lg cursor-pointer shadow-xs"
                          >
                            <Zap className="w-3 h-3" />
                            <span>{isBoosted ? 'Extend Boost' : 'Boost'}</span>
                          </button>
                        )}
                        {item.status === 'ACTIVE' ? (
                          <button
                            onClick={() => handleStatusChange(item.id, 'SOLD')}
                            className="text-[11px] font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 px-2.5 py-1 rounded-lg cursor-pointer"
                          >
                            Mark Sold
                          </button>
                        ) : (
                          <button
                            onClick={() => handleStatusChange(item.id, 'ACTIVE')}
                            className="text-[11px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded-lg cursor-pointer"
                          >
                            Reactivate
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <Link href={`/listing/${item.id}`} className="text-slate-400 hover:text-[#5423A5]">
                          <ExternalLink className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => handleDeleteListing(item.id)}
                          className="text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Direct Chats */}
      {activeTab === 'messages' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-xs grid grid-cols-1 md:grid-cols-3 min-h-[520px]">
          {/* Threads list */}
          <div className="border-r border-slate-200 p-4 space-y-2">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Direct Buyer &amp; Seller Chats ({conversations.length})
            </h3>
            {conversations.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-10">No chat threads yet.</p>
            ) : (
              conversations.map((c) => {
                const isSelected = selectedConvId === c.id;
                return (
                  <button
                    key={c.id}
                    onClick={() => setSelectedConvId(c.id)}
                    className={`w-full text-left p-3 rounded-2xl transition-all cursor-pointer ${
                      isSelected ? 'bg-indigo-50 border border-indigo-200' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <span className="text-xs font-bold text-slate-900 truncate">
                        {c.buyerId === user.id ? c.sellerName : c.buyerName}
                      </span>
                      <span className="text-[10px] text-slate-400">₹{c.listingPrice}</span>
                    </div>
                    <p className="text-[11px] font-medium text-slate-700 truncate mt-0.5">
                      {c.listingTitle}
                    </p>
                    {c.lastMessageSnippet && (
                      <p className="text-[11px] text-slate-400 truncate mt-1">
                        {c.lastMessageSnippet}
                      </p>
                    )}
                  </button>
                );
              })
            )}
          </div>

          {/* Active conversation messages */}
          <div className="md:col-span-2 flex flex-col justify-between h-[520px] p-4">
            {selectedConvId ? (() => {
              const activeConv = conversations.find((c) => c.id === selectedConvId);
              const peerPhone = activeConv
                ? activeConv.buyerId === user.id
                  ? activeConv.sellerPhone
                  : activeConv.buyerPhone
                : undefined;
              const peerName = activeConv
                ? activeConv.buyerId === user.id
                  ? activeConv.sellerName
                  : activeConv.buyerName
                : 'Peer';
              return (
                <>
                  {/* Chat Header with Direct Phone Option */}
                  {activeConv && (
                    <div className="pb-3 mb-2 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">{peerName}</p>
                        <Link href={`/listing/${activeConv.listingId}`} className="text-[11px] text-[#5423A5] hover:underline truncate block">
                          {activeConv.listingTitle} (₹{activeConv.listingPrice})
                        </Link>
                      </div>
                      {peerPhone && (
                        <a
                          href={`tel:${peerPhone}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFF0E2] hover:bg-[#FF7900] text-[#D96500] hover:text-white text-xs font-bold border border-[#FF7900]/30 transition-colors"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          <span>Call {peerPhone}</span>
                        </a>
                      )}
                    </div>
                  )}

                  <div className="flex-1 overflow-y-auto space-y-3 p-2">
                    {messages.map((m) => {
                      const isMe = m.senderId === user.id;
                      return (
                        <div key={m.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                          <span className="text-[10px] text-slate-400 mb-0.5">{m.senderName}</span>
                          <div className={`p-3 rounded-2xl text-xs max-w-sm ${
                            isMe ? 'bg-[#5423A5] text-white rounded-br-xs' : 'bg-slate-100 text-slate-800 rounded-bl-xs'
                          }`}>
                            {m.content}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="pt-2 border-t border-slate-100 space-y-2">
                    <form onSubmit={handleSendMessage} className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Type message, share phone number, or coordinate campus meetup..."
                        value={newMsgContent}
                        onChange={(e) => {
                          setNewMsgContent(e.target.value);
                          const v = validateNegotiationMessage(e.target.value);
                          setChatValidationError(v.isValid ? '' : v.error || 'Invalid message.');
                        }}
                        className="flex-1 text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5423A5]/20"
                      />
                      <button
                        type="submit"
                        disabled={sendingMsg || Boolean(chatValidationError)}
                        className="px-4 py-2 bg-[#5423A5] text-white rounded-xl text-xs font-bold hover:bg-[#35105F] cursor-pointer disabled:opacity-50"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                    </form>

                    {chatValidationError && (
                      <div className="p-2 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-[11px] flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0 text-rose-600" />
                        <span>{chatValidationError}</span>
                      </div>
                    )}
                  </div>
                </>
              );
            })() : (
              <div className="flex items-center justify-center h-full text-xs text-slate-400">
                Select a conversation on the left to start chatting.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 3: Favorites */}
      {activeTab === 'favorites' && (
        <div className="space-y-4">
          <h2 className="text-sm font-bold text-slate-900">Saved Items ({favorites.length})</h2>
          {favorites.length === 0 ? (
            <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-12 text-center space-y-2">
              <Heart className="w-10 h-10 text-slate-300 mx-auto" />
              <h3 className="text-sm font-bold text-slate-900">No saved items</h3>
              <p className="text-xs text-slate-500">
                Tap the heart icon on any listing to save it here for later.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-2.5 sm:gap-5">
              {favorites.map((item) => (
                <ProductCard key={item.id} listing={item} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Student Verification */}
      {activeTab === 'verification' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-8 max-w-2xl mx-auto space-y-6 shadow-xs">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-200">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Student ID Verification</h2>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Get the green &quot;Verified Student&quot; badge to boost trust among buyers and sellers across college campuses.
            </p>
          </div>

          {/* Current Status Banner */}
          <div className={`p-4 rounded-2xl border text-xs flex items-center gap-3 ${
            user.accountType === 'INSTITUTE_STUDENT' || user.verificationStatus === 'AUTO_VERIFIED' || user.verificationStatus === 'VERIFIED'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : user.verificationStatus === 'PENDING'
              ? 'bg-amber-50 border-amber-200 text-amber-800'
              : user.verificationStatus === 'REJECTED'
              ? 'bg-red-50 border-red-200 text-red-800'
              : 'bg-slate-50 border-slate-200 text-slate-700'
          }`}>
            {user.accountType === 'INSTITUTE_STUDENT' || user.verificationStatus === 'AUTO_VERIFIED' || user.verificationStatus === 'VERIFIED' ? (
              <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
            ) : user.verificationStatus === 'PENDING' ? (
              <Clock className="w-5 h-5 text-amber-600 shrink-0" />
            ) : user.verificationStatus === 'REJECTED' ? (
              <XCircle className="w-5 h-5 text-red-600 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-slate-400 shrink-0" />
            )}
            <div>
              <span className="font-bold block">
                Status:{' '}
                {user.accountType === 'INSTITUTE_STUDENT'
                  ? 'INSTITUTE_AUTO_VERIFIED'
                  : user.verificationStatus || 'UNVERIFIED'}
              </span>
              <span className="text-[11px] opacity-80">
                {user.accountType === 'INSTITUTE_STUDENT'
                  ? `Academic domain verified (${user.collegeName || user.email}). Full Buy & Sell permissions are active.`
                  : user.verificationStatus === 'VERIFIED'
                  ? 'Your student identity is fully verified. You can post and sell items freely.'
                  : user.verificationStatus === 'PENDING'
                  ? 'Your student ID is under review by the Admin KYC desk. Selling will unlock upon verification approval.'
                  : user.verificationStatus === 'REJECTED'
                  ? `Verification rejected: ${user.rejectionReason || 'Please submit a clear photo of your college ID.'}`
                  : 'Normal user account (Buyer Only).'}
              </span>
            </div>
          </div>

          {/* Registered Details Summary Card */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl text-xs space-y-2">
            <span className="font-bold text-slate-800 uppercase tracking-wider text-[10px] block">
              Registered Profile Details
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-600">
              <div><strong className="text-slate-800">Name:</strong> {user.fullName}</div>
              <div><strong className="text-slate-800">Phone:</strong> {user.phone || 'Not provided'}</div>
              {user.alternatePhone && <div><strong className="text-slate-800">Alt Phone:</strong> {user.alternatePhone}</div>}
              <div><strong className="text-slate-800">Address:</strong> {user.address || 'Not provided'}</div>
              {user.collegeName && <div><strong className="text-slate-800">College:</strong> {user.collegeName}</div>}
              {user.collegeIdNumber && <div><strong className="text-slate-800">ID / Roll No:</strong> {user.collegeIdNumber}</div>}
              <div>
                <strong className="text-slate-800">ID Photograph:</strong>{' '}
                {idCardUrl ? (
                  <span className="text-emerald-700 font-bold">
                    ✓ Photo Attached ({user.verificationStatus === 'VERIFIED' ? 'Approved' : user.verificationStatus === 'REJECTED' ? 'Rejected' : 'Under Review'})
                  </span>
                ) : (
                  <span className="text-amber-600 font-bold">
                    ✕ Photo Not Uploaded
                  </span>
                )}
              </div>
              <div>
                <strong className="text-slate-800">Selling Permission:</strong>{' '}
                <span className={user.canSell ? 'text-emerald-600 font-bold' : 'text-amber-600 font-bold'}>
                  {user.canSell ? '✓ Enabled (Can Buy & Sell)' : '✕ Disabled (Buyer Only)'}
                </span>
              </div>
            </div>
          </div>

          {verifFeedback && (
            <div className="bg-emerald-50 text-emerald-700 text-xs p-3 rounded-xl border border-emerald-200">
              {verifFeedback}
            </div>
          )}

          {/* Current Verification Flow based on Photo Status */}
          {/* STATE 1: APPROVED / VERIFIED */}
          {(user.accountType === 'INSTITUTE_STUDENT' || user.verificationStatus === 'AUTO_VERIFIED' || user.verificationStatus === 'VERIFIED') && (
            <div className="p-5 rounded-2xl bg-emerald-50/80 border border-emerald-200 space-y-3.5">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  <span>Student ID Status: Approved &amp; Verified</span>
                </span>
                <span className="text-[10px] px-2.5 py-1 rounded-full bg-emerald-600 text-white font-bold tracking-wide">
                  Active Verified Seller
                </span>
              </div>
              {idCardUrl ? (
                <div className="relative rounded-2xl overflow-hidden border-2 border-emerald-400 bg-white max-w-sm shadow-sm">
                  <img src={idCardUrl} alt="Verified Student ID Card" className="w-full h-44 object-cover" />
                  <div className="absolute bottom-2 left-2 px-2.5 py-1 bg-emerald-700 text-white text-[10px] font-bold rounded-lg flex items-center gap-1 shadow-sm">
                    <ShieldCheck className="w-3.5 h-3.5" /> Approved &amp; Verified by KYC Desk
                  </div>
                </div>
              ) : (
                <p className="text-xs text-emerald-700">
                  Auto-verified via official college domain. You have full privileges to list and sell items across campus.
                </p>
              )}
            </div>
          )}

          {/* STATE 2: UNDER REVIEW (PENDING) */}
          {(user.verificationStatus === 'PENDING' || verifStatus === 'PENDING') && !isReuploading && (
            <div className="p-5 rounded-2xl bg-amber-50/80 border border-amber-200 space-y-3.5">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-amber-600 animate-pulse" />
                  <span>Student ID Status: Under Review by KYC Desk</span>
                </span>
                <span className="text-[10px] px-2.5 py-1 rounded-full bg-amber-500 text-white font-bold tracking-wide">
                  Pending Verification
                </span>
              </div>
              {idCardUrl ? (
                <div className="relative rounded-2xl overflow-hidden border-2 border-amber-300 bg-white max-w-sm shadow-sm">
                  <img src={idCardUrl} alt="Submitted Student ID Card" className="w-full h-44 object-cover" />
                  <div className="absolute bottom-2 left-2 px-2.5 py-1 bg-slate-900/80 text-white text-[10px] font-bold rounded-lg flex items-center gap-1 shadow-sm">
                    <Clock className="w-3.5 h-3.5 text-amber-400" /> Photo Uploaded • Awaiting Admin Approval
                  </div>
                </div>
              ) : (
                <p className="text-xs text-amber-700">
                  Student details submitted. Verification in progress.
                </p>
              )}
              <p className="text-xs text-amber-800 leading-relaxed">
                Your college ID photograph is currently in the verification queue. KYC verification officers verify student IDs within 15–30 minutes during campus working hours.
              </p>
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setIsReuploading(true)}
                  className="text-xs font-bold text-[#5423A5] hover:underline flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Upload a different or clearer ID card photo</span>
                </button>
              </div>
            </div>
          )}

          {/* STATE 3: REJECTED */}
          {(user.verificationStatus === 'REJECTED' || verifStatus === 'REJECTED') && !isReuploading && (
            <div className="p-5 rounded-2xl bg-rose-50/80 border border-rose-200 space-y-3.5">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="text-xs font-bold text-rose-900 flex items-center gap-1.5">
                  <XCircle className="w-4 h-4 text-rose-600" />
                  <span>Student ID Status: Verification Rejected</span>
                </span>
                <span className="text-[10px] px-2.5 py-1 rounded-full bg-rose-600 text-white font-bold tracking-wide">
                  Rejected
                </span>
              </div>
              {idCardUrl && (
                <div className="relative rounded-2xl overflow-hidden border-2 border-rose-300 bg-white max-w-sm shadow-sm opacity-80">
                  <img src={idCardUrl} alt="Rejected Student ID" className="w-full h-44 object-cover grayscale-[25%]" />
                  <div className="absolute bottom-2 left-2 px-2.5 py-1 bg-rose-800/90 text-white text-[10px] font-bold rounded-lg flex items-center gap-1 shadow-sm">
                    <XCircle className="w-3.5 h-3.5" /> Rejected Photo
                  </div>
                </div>
              )}
              <div className="p-3 bg-white rounded-xl border border-rose-200 text-xs text-rose-800">
                <strong>Reason:</strong> {user.rejectionReason || 'Uploaded ID card photo was blurry, cropped, or not recognizable.'}
              </div>
              <button
                type="button"
                onClick={() => {
                  setIdCardUrl('');
                  setIsReuploading(true);
                }}
                className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-sm transition-all cursor-pointer inline-flex items-center gap-2"
              >
                <Upload className="w-4 h-4" />
                <span>Upload New ID Card Photo &amp; Re-submit</span>
              </button>
            </div>
          )}

          {/* STATE 4: UNVERIFIED OR RE-UPLOADING (FORM WITH PHOTO UPLOAD & PREVIEW — NO RAW URL) */}
          {user.accountType !== 'INSTITUTE_STUDENT' && user.verificationStatus !== 'VERIFIED' && user.verificationStatus !== 'AUTO_VERIFIED' && ((user.verificationStatus !== 'PENDING' && user.verificationStatus !== 'REJECTED') || isReuploading) && (
            <form onSubmit={handleSubmitVerification} className="space-y-4 pt-2">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Institution / University Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. KIIT University or OUTR Bhubaneswar"
                  value={instName}
                  onChange={(e) => setInstName(e.target.value)}
                  className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#5423A5]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Roll / Enrollment Number *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 21051980 or SOA22ECE041"
                  value={enrollmentNo}
                  onChange={(e) => setEnrollmentNo(e.target.value)}
                  className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#5423A5]"
                />
              </div>

              {/* Student ID Card Photograph — No raw URL input */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Camera className="w-4 h-4 text-[#5423A5]" />
                    <span>Student ID Card Photograph *</span>
                  </span>
                  {idCardUrl ? (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                      Photo Attached
                    </span>
                  ) : (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold">
                      Photo Not Uploaded
                    </span>
                  )}
                </label>

                {uploadingIdCard ? (
                  <div className="border-2 border-dashed border-[#5423A5] rounded-2xl p-6 text-center space-y-2 bg-[#F1EAFE]/40 animate-pulse max-w-md">
                    <div className="w-7 h-7 border-3 border-[#5423A5] border-t-transparent rounded-full animate-spin mx-auto" />
                    <p className="text-xs font-bold text-[#5423A5]">Uploading Student ID to Cloudinary CDN...</p>
                  </div>
                ) : idCardUrl ? (
                  <div className="relative rounded-2xl overflow-hidden border-2 border-emerald-500/50 bg-slate-100 group max-w-md">
                    <img src={idCardUrl} alt="Uploaded Student ID Card" className="w-full h-44 object-cover" />
                    <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <label className="px-3 py-1.5 bg-white text-slate-800 rounded-lg text-xs font-bold hover:bg-slate-100 cursor-pointer shadow-md">
                        <span>Change Photo</span>
                        <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                      </label>
                      <button
                        type="button"
                        onClick={() => setIdCardUrl('')}
                        className="px-3 py-1.5 bg-rose-600 text-white rounded-lg text-xs font-bold hover:bg-rose-700 shadow-md cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                    <div className="absolute bottom-2 left-2 px-2.5 py-1 bg-emerald-600 text-white rounded-lg text-[10px] font-bold flex items-center gap-1 shadow-sm">
                      <CheckCircle className="w-3 h-3" /> ID Photo Ready for Submission
                    </div>
                  </div>
                ) : (
                  <div className="border-2 border-dashed border-slate-300 rounded-2xl p-5 text-center space-y-2.5 bg-slate-50 hover:border-[#5423A5] transition-colors">
                    <div className="w-10 h-10 rounded-full bg-white text-slate-400 mx-auto flex items-center justify-center shadow-xs">
                      <ImageIcon className="w-5 h-5 text-slate-400" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-800">
                        Photo Not Uploaded
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Please upload your college student ID card photo to verify student status.
                      </p>
                    </div>
                    <div className="pt-1 flex flex-col sm:flex-row items-center justify-center gap-2">
                      <label className="px-4 py-2 bg-[#5423A5] hover:bg-[#35105F] text-white rounded-xl text-xs font-bold cursor-pointer transition-all shadow-sm flex items-center gap-1.5">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Browse ID Photo from Computer</span>
                        <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                      </label>
                    </div>
                    <p className="text-[10px] text-slate-400">PNG, JPG or WebP (Max 5MB)</p>
                  </div>
                )}

                <span className="text-[11px] text-slate-400 block">
                  Confidential: Stored securely and only visible to authorized verification officers.
                </span>
              </div>

              <div className="pt-2 flex items-center gap-2">
                {isReuploading && (
                  <button
                    type="button"
                    onClick={() => setIsReuploading(false)}
                    className="py-3 px-4 rounded-2xl text-xs font-bold border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                )}
                <button
                  type="submit"
                  disabled={submittingVerif || !idCardUrl}
                  className="flex-1 py-3.5 rounded-2xl text-xs sm:text-sm font-bold bg-[#5423A5] text-white hover:bg-[#35105F] shadow-lg shadow-[#5423A5]/25 cursor-pointer disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                >
                  {submittingVerif ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4" />
                      <span>Submit for Verification</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Sponsored Boost Modal (24hr ₹9, 3 days ₹19, 5 days ₹39 — Strictly Non-Refundable) */}
      {boostTargetListing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full overflow-hidden">
            <div className="bg-gradient-to-r from-[#FF7900] to-[#D96500] p-5 text-white relative">
              <button
                type="button"
                onClick={() => setBoostTargetListing(null)}
                className="absolute top-4 right-4 p-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-2 mb-1">
                <Sparkles className="w-5 h-5" />
                <span className="text-[10px] font-black uppercase tracking-wider">Sponsored Product Boost</span>
              </div>
              <h3 className="text-lg font-black leading-tight">Boost &quot;{boostTargetListing.title}&quot;</h3>
              <p className="text-xs text-white/90 mt-1">
                Pin your listing to the top of campus search &amp; Sponsored Picks. Strictly non-refundable.
              </p>
            </div>

            <div className="p-5 space-y-4">
              {boostSuccessTxn ? (
                <div className="py-4 text-center space-y-3">
                  <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto" />
                  <h4 className="text-base font-black text-slate-900">Sponsored Boost Activated!</h4>
                  <p className="text-xs text-slate-600">
                    Plan: <strong>{boostSuccessTxn.planName}</strong> (₹{boostSuccessTxn.amountPaid} • Non-Refundable)
                  </p>
                  <p className="text-[11px] font-mono text-slate-500">Txn: {boostSuccessTxn.txnNumber}</p>
                  <button
                    type="button"
                    onClick={() => setBoostTargetListing(null)}
                    className="w-full py-2.5 rounded-xl bg-[#5423A5] text-white text-xs font-bold cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <>
                  <div className="space-y-2">
                    {(boostPlans.length > 0
                      ? boostPlans
                      : [
                          { id: 'boost_24h', name: '24 Hours Boost', durationHours: 24, durationLabel: '24 Hours', price: 9, isActive: true, isRefundable: false as const, badgeText: 'Sponsored • 24h', description: 'Top placement for 24 hours' },
                          { id: 'boost_3d', name: '3 Days Boost', durationHours: 72, durationLabel: '3 Days', price: 19, isActive: true, isRefundable: false as const, badgeText: 'Sponsored • 3d', description: 'Priority placement for 3 days' },
                          { id: 'boost_5d', name: '5 Days Boost', durationHours: 120, durationLabel: '5 Days', price: 39, isActive: true, isRefundable: false as const, badgeText: 'Sponsored • 5d', description: 'Maximum visibility for 5 days' },
                        ]
                    ).map((plan) => (
                      <button
                        key={plan.id}
                        type="button"
                        onClick={() => setSelectedBoostPlanId(plan.id)}
                        className={`w-full p-3.5 rounded-2xl border text-left flex items-center justify-between cursor-pointer transition-all ${
                          selectedBoostPlanId === plan.id
                            ? 'border-[#FF7900] bg-[#FFF7ED] ring-2 ring-[#FF7900]/25'
                            : 'border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-black text-slate-900">{plan.name}</span>
                            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200">
                              Non-Refundable
                            </span>
                          </div>
                          <span className="text-[11px] text-slate-500 block mt-0.5">{plan.description}</span>
                        </div>
                        <span className="text-base font-black text-[#FF7900] shrink-0">₹{plan.price}</span>
                      </button>
                    ))}
                  </div>

                  <div className="flex gap-2">
                    {(['UPI', 'CARD'] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setBoostPaymentMethod(m)}
                        className={`flex-1 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                          boostPaymentMethod === m
                            ? 'border-[#5423A5] bg-[#F1EAFE] text-[#5423A5]'
                            : 'border-slate-200 text-slate-600'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>

                  <label className="p-3 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-2 text-[11px] text-rose-900 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={boostNonRefundableAccepted}
                      onChange={(e) => setBoostNonRefundableAccepted(e.target.checked)}
                      className="mt-0.5 w-4 h-4 accent-[#FF7900] shrink-0"
                    />
                    <span>
                      <strong>Non-Refundable Policy:</strong> I confirm that Sponsored Boost charges (₹
                      {(boostPlans.find((p) => p.id === selectedBoostPlanId)?.price ?? 9)}) are strictly non-refundable.
                    </span>
                  </label>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setBoostTargetListing(null)}
                      className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleActivateBoost}
                      disabled={boosting || !boostNonRefundableAccepted}
                      className="px-5 py-2.5 rounded-xl bg-[#FF7900] hover:bg-[#D96500] text-white text-xs font-bold cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
                    >
                      <Zap className="w-3.5 h-3.5" />
                      <span>{boosting ? 'Activating...' : 'Pay & Activate Boost'}</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-xs text-slate-400">Loading Dashboard...</div>}>
      <DashboardContent />
    </Suspense>
  );
}
