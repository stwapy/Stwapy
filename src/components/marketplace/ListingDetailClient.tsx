'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api, Listing, validateNegotiationMessage } from '@/lib/api';
import { resolveCategorySlug } from '@/lib/seo';
import { useAuth } from '@/context/AuthContext';
import ProductCard from '@/components/marketplace/ProductCard';
import {
  Heart,
  ShieldCheck,
  MapPin,
  Building2,
  Eye,
  MessageCircle,
  Flag,
  ChevronLeft,
  Send,
  AlertTriangle,
  CheckCircle,
  IndianRupee,
  Phone,
  Copy,
  Check,
  Sparkles,
  AlertCircle,
  Tag,
} from 'lucide-react';
import Link from 'next/link';

type ListingWithRelated = Listing & { sellerOtherListings?: Listing[] };

interface ListingDetailClientProps {
  initialListing?: ListingWithRelated | null;
}

export default function ListingDetailClient({
  initialListing = null,
}: ListingDetailClientProps) {
  const { id } = useParams() as { id: string };
  const { user } = useAuth();
  const router = useRouter();

  const [listing, setListing] = useState<ListingWithRelated | null>(
    initialListing
  );
  const [loading, setLoading] = useState<boolean>(!initialListing);
  const [selectedImageIndex, setSelectedImageIndex] = useState<number>(0);
  const [isFavorited, setIsFavorited] = useState<boolean>(
    Boolean(initialListing?.isFavoritedByMe)
  );
  const [phoneCopied, setPhoneCopied] = useState<boolean>(false);
  const [showPhoneNumber, setShowPhoneNumber] = useState<boolean>(true);

  const [chatModalOpen, setChatModalOpen] = useState<boolean>(false);
  const [offerPrice, setOfferPrice] = useState<string>('');
  const [chatMessage, setChatMessage] = useState<string>('');
  const [negotiationError, setNegotiationError] = useState<string>('');
  const [isSendingMessage, setIsSendingMessage] = useState<boolean>(false);
  const [chatSuccess, setChatSuccess] = useState<boolean>(false);

  const [reportModalOpen, setReportModalOpen] = useState<boolean>(false);
  const [reportReason, setReportReason] = useState<string>('PROHIBITED_ITEM');
  const [reportDetails, setReportDetails] = useState<string>('');
  const [reportSubmitted, setReportSubmitted] = useState<boolean>(false);

  const openNegotiationModal = () => {
    if (!listing) return;
    if (!user) {
      router.push(`/auth/login?redirect=/listing/${id}`);
      return;
    }
    setChatModalOpen(true);
    setNegotiationError('');
    if (listing.isNegotiable && listing.price > 0) {
      const suggested = Math.max(1, Math.round(listing.price * 0.9));
      setOfferPrice(suggested.toString());
      setChatMessage(
        `Hi, I am interested in "${listing.title}". Would you consider ₹${suggested}? Let's coordinate on campus.`
      );
    } else {
      setOfferPrice(listing.price.toString());
      setChatMessage(
        `Hi, I am interested in "${listing.title}". Is it still available to inspect on campus?`
      );
    }
  };

  const handleChatMessageChange = (val: string) => {
    setChatMessage(val);
    const result = validateNegotiationMessage(val);
    if (!result.isValid) {
      setNegotiationError(result.error || 'Message is too long.');
    } else {
      setNegotiationError('');
    }
  };

  const handleCopyPhone = () => {
    if (!listing?.sellerPhone) return;
    navigator.clipboard.writeText(listing.sellerPhone);
    setPhoneCopied(true);
    setTimeout(() => setPhoneCopied(false), 2000);
  };

  useEffect(() => {
    async function loadListing() {
      try {
        if (!initialListing) setLoading(true);
        const data = await api.getListingById(id);
        if (data) {
          setListing(data);
          setIsFavorited(Boolean(data.isFavoritedByMe));
        } else if (!initialListing) {
          setListing(null);
        }
      } catch (err) {
        console.error('Error fetching listing:', err);
        if (!initialListing) setListing(null);
      } finally {
        setLoading(false);
      }
    }
    if (id && (!initialListing || user)) {
      loadListing();
    }
  }, [id, user, initialListing]);

  const handleFavoriteToggle = async () => {
    if (!user) {
      alert('Please log in to save items to your favorites.');
      return;
    }
    try {
      const res = await api.toggleFavorite(id);
      setIsFavorited(res.isFavorited);
    } catch (err) {
      console.error('Favorite error:', err);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      router.push(`/auth/login?redirect=/listing/${id}`);
      return;
    }

    const trimmedMsg = chatMessage.trim();
    if (!trimmedMsg) {
      setNegotiationError('Please enter a message for the seller.');
      return;
    }

    const validation = validateNegotiationMessage(trimmedMsg);
    if (!validation.isValid) {
      setNegotiationError(validation.error || 'Invalid message.');
      return;
    }

    try {
      setIsSendingMessage(true);
      const fullContent =
        listing?.isNegotiable && offerPrice
          ? `[Offer: ₹${offerPrice}] ${trimmedMsg}`
          : trimmedMsg;

      await api.sendMessage({
        listingId: id,
        content: fullContent,
        buyerPhone: user.phone,
      });
      setChatSuccess(true);
      setTimeout(() => {
        setChatModalOpen(false);
        setChatSuccess(false);
        router.push('/dashboard?tab=messages');
      }, 1100);
    } catch (err: any) {
      alert(err?.message || 'Failed to send message');
    } finally {
      setIsSendingMessage(false);
    }
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      router.push('/auth/login');
      return;
    }

    try {
      await api.submitReport({
        targetType: 'LISTING',
        targetId: id,
        reason: reportReason,
        details: reportDetails,
      });
      setReportSubmitted(true);
      setTimeout(() => {
        setReportModalOpen(false);
        setReportSubmitted(false);
      }, 1500);
    } catch (err: any) {
      alert(err?.message || 'Failed to submit report');
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="animate-pulse space-y-6">
          <div className="h-6 bg-slate-200 rounded w-1/4" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 aspect-[4/3] bg-slate-200 rounded-3xl" />
            <div className="space-y-4">
              <div className="h-8 bg-slate-200 rounded w-3/4" />
              <div className="h-6 bg-slate-200 rounded w-1/2" />
              <div className="h-32 bg-slate-200 rounded" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto" />
        <h1 className="text-xl font-bold text-slate-900">Listing Not Found</h1>
        <p className="text-xs text-slate-500">
          This listing may have been sold or removed by the seller.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-[#5423A5] text-white"
        >
          <ChevronLeft className="w-4 h-4" />
          Back to Marketplace
        </Link>
      </div>
    );
  }

  const images = listing.images && listing.images.length > 0 ? listing.images : [];
  const currentImage = images[selectedImageIndex]?.url || images[0]?.url || '';
  const isSponsoredActive = Boolean(
    listing.isSponsored &&
      (!listing.boostExpiresAt ||
        new Date(listing.boostExpiresAt).getTime() > Date.now())
  );
  const cleanDigitsPhone = listing.sellerPhone
    ? listing.sellerPhone.replace(/[^0-9]/g, '')
    : '';
  const whatsappPhone =
    cleanDigitsPhone.length === 10 ? `91${cleanDigitsPhone}` : cleanDigitsPhone;
  const categorySlug = resolveCategorySlug(
    listing.categoryId,
    listing.categoryName
  );

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 py-8 space-y-8">
      {/* Breadcrumb Navigation */}
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-2 text-xs font-medium text-slate-500"
      >
        <Link href="/" className="hover:text-[#5423A5]">
          Campus Marketplace
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          href={`/category/${categorySlug}`}
          className="text-slate-700 hover:text-[#5423A5]"
        >
          {listing.categoryName}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-slate-400 truncate max-w-[200px]">
          {listing.title}
        </span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Image Gallery & Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Main Photo Viewer */}
          <div className="relative aspect-[4/3] rounded-3xl overflow-hidden bg-slate-950 border border-slate-200 shadow-sm">
            {currentImage ? (
              <img
                src={currentImage}
                alt={`${listing.title} — ${listing.condition.replace('_', ' ')} ${listing.categoryName}${listing.institutionName ? ` at ${listing.institutionName}` : ''}`}
                className="w-full h-full object-contain"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-sm text-slate-400">
                No Photo Uploaded
              </div>
            )}
            {isSponsoredActive && (
              <div className="absolute top-4 left-4 bg-gradient-to-r from-[#FF7900] to-[#F59E0B] text-white text-xs font-black px-3 py-1 rounded-full shadow-md flex items-center gap-1.5 uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Sponsored Product</span>
              </div>
            )}
            {listing.status === 'SOLD' && (
              <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center">
                <span className="text-2xl font-black text-rose-400 border-2 border-rose-400 px-6 py-2 rounded-2xl rotate-[-6deg]">
                  ITEM SOLD
                </span>
              </div>
            )}
          </div>

          {/* Thumbnail Strip */}
          {images.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-2">
              {images.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setSelectedImageIndex(idx)}
                  aria-label={`View photo ${idx + 1} of ${listing.title}`}
                  className={`w-20 h-20 rounded-xl overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                    selectedImageIndex === idx
                      ? 'border-[#5423A5] scale-105'
                      : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img
                    src={img.url}
                    alt={`${listing.title} — photo ${idx + 1}`}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </button>
              ))}
            </div>
          )}

          {/* Description Block */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 space-y-4 shadow-xs">
            <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">
              Product Description
            </h2>
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {listing.description}
            </p>

            <div className="pt-4 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <span className="text-slate-400 block font-medium">
                  Condition
                </span>
                <span className="font-bold text-slate-800">
                  {listing.condition.replace('_', ' ')}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block font-medium">
                  Pricing
                </span>
                <span className="font-bold text-slate-800">
                  {listing.isNegotiable ? (
                    <span className="text-[#FF7900]">
                      Negotiable (Open to offers)
                    </span>
                  ) : (
                    <span className="text-emerald-700">Fixed Campus Price</span>
                  )}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block font-medium">
                  Listed Date
                </span>
                <span className="font-bold text-slate-800">
                  {new Date(listing.createdAt).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Price Card, Direct Contact (Chat + Phone), Seller Info */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 space-y-5 shadow-xs">
            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  {listing.isNegotiable
                    ? 'Asking Price (Negotiable)'
                    : 'Fixed Price'}
                </span>
                {isSponsoredActive && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-black uppercase">
                    <Sparkles className="w-3 h-3 text-[#FF7900]" /> Sponsored
                  </span>
                )}
              </div>
              <div className="flex items-baseline gap-2">
                {listing.price === 0 ? (
                  <span className="text-3xl font-black text-[#15803D]">
                    FREE GIVEAWAY
                  </span>
                ) : (
                  <>
                    <span className="text-3xl font-black text-[#222222]">
                      ₹{listing.price.toLocaleString('en-IN')}
                    </span>
                    {listing.isNegotiable ? (
                      <span className="text-xs font-bold text-[#FF7900] bg-[#FFF0E2] px-2.5 py-0.5 rounded-full border border-[#FF7900]/30">
                        Negotiable
                      </span>
                    ) : (
                      <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                        Fixed Price
                      </span>
                    )}
                  </>
                )}
              </div>
              <h1 className="text-lg font-bold text-[#222222] mt-2 leading-snug">
                {listing.title}
              </h1>
            </div>

            {/* Availability Status */}
            <div className="flex items-center justify-between text-xs py-2 px-3 bg-[#ECFDF5] border border-emerald-200/60 rounded-xl text-[#15803D]">
              <div className="flex items-center gap-1.5 font-semibold">
                <span className="w-2 h-2 rounded-full bg-[#15803D] animate-pulse" />
                <span>
                  {listing.status === 'SOLD'
                    ? 'Item Sold'
                    : 'Available • Direct Meetup'}
                </span>
              </div>
              <span className="text-[11px] text-[#15803D] bg-emerald-100/60 px-2 py-0.5 rounded-md font-medium">
                {listing.sellerVerificationStatus === 'VERIFIED'
                  ? 'Verified Student'
                  : 'Campus Seller'}
              </span>
            </div>

            {/* Direct Contact CTAs */}
            <div className="space-y-3 pt-1">
              <button
                type="button"
                onClick={openNegotiationModal}
                disabled={listing.status === 'SOLD'}
                className="w-full py-3.5 rounded-2xl text-sm font-bold bg-[#5423A5] hover:bg-[#35105F] text-white shadow-md shadow-[#5423A5]/25 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
              >
                <MessageCircle className="w-4 h-4" />
                <span>
                  {listing.isNegotiable
                    ? 'Chat & Make Price Offer'
                    : 'Chat with Seller'}
                </span>
              </button>

              {listing.sellerPhone ? (
                <div className="p-3.5 rounded-2xl bg-[#FFF7ED] border border-[#FF7900]/30 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-xl bg-[#FF7900] text-white flex items-center justify-center shrink-0">
                        <Phone className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#D96500] block">
                          Direct Seller Phone
                        </span>
                        <span className="text-sm font-black text-[#222222] font-mono">
                          {showPhoneNumber ? listing.sellerPhone : '••••••••••'}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowPhoneNumber(!showPhoneNumber)}
                      className="text-[10px] font-bold text-[#5423A5] hover:underline cursor-pointer"
                    >
                      {showPhoneNumber ? 'Hide' : 'Show'}
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <a
                      href={`tel:${listing.sellerPhone}`}
                      className="py-2 rounded-xl text-[11px] font-bold bg-[#FF7900] hover:bg-[#D96500] text-white flex items-center justify-center gap-1 transition-colors"
                    >
                      <Phone className="w-3 h-3" />
                      <span>Call</span>
                    </a>
                    <a
                      href={`https://wa.me/${whatsappPhone}?text=${encodeURIComponent(`Hi, I saw your listing "${listing.title}" on Stwapy.`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-2 rounded-xl text-[11px] font-bold bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center gap-1 transition-colors"
                    >
                      <MessageCircle className="w-3 h-3" />
                      <span>WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyPhone}
                      className="py-2 rounded-xl text-[11px] font-bold bg-white hover:bg-slate-50 text-[#222222] border border-slate-200 flex items-center justify-center gap-1 transition-colors cursor-pointer"
                    >
                      {phoneCopied ? (
                        <Check className="w-3 h-3 text-emerald-600" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                      <span>{phoneCopied ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600 flex items-center gap-2">
                  <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>
                    Seller prefers in-app chat first. Use{' '}
                    <strong>Chat with Seller</strong> above to coordinate or
                    request phone contact.
                  </span>
                </div>
              )}

              <button
                type="button"
                onClick={handleFavoriteToggle}
                className="w-full py-2.5 rounded-xl text-xs font-bold bg-[#F1EAFE] hover:bg-[#e4d5fd] text-[#5423A5] border border-[#5423A5]/25 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Heart
                  className={`w-3.5 h-3.5 ${isFavorited ? 'text-[#FF7900] fill-[#FF7900]' : 'text-[#5423A5]'}`}
                />
                <span>
                  {isFavorited ? 'Saved in Wishlist' : 'Save to Wishlist'}
                </span>
              </button>
            </div>

            <div className="space-y-2 pt-2 border-t border-[#E5E7EB] text-[11px] text-[#6B7280]">
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#5423A5] shrink-0" />
                <span>
                  <strong>No Delivery Service:</strong> Meet directly on campus
                  to inspect &amp; buy.
                </span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-[#15803D] shrink-0" />
                <span>
                  Contact directly via Stwapy Chat or Phone before meeting at{' '}
                  {listing.meetingArea}.
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-[#E5E7EB] flex items-center justify-between text-[11px] text-[#858585]">
              <span className="flex items-center gap-1">
                <Eye className="w-3.5 h-3.5" /> {listing.viewCount} students
                viewed
              </span>
              <button
                type="button"
                onClick={() => setReportModalOpen(true)}
                className="text-[#858585] hover:text-[#DC2626] flex items-center gap-1 cursor-pointer transition-colors"
              >
                <Flag className="w-3 h-3" /> Report Listing
              </button>
            </div>
          </div>

          {/* Seller Profile Card */}
          <div className="bg-white rounded-3xl border border-[#E5E7EB] p-6 space-y-4 shadow-xs">
            <h2 className="text-xs font-bold text-[#858585] uppercase tracking-wider">
              Student Seller Information
            </h2>

            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[#F1EAFE] text-[#5423A5] font-black text-lg flex items-center justify-center border border-[#5423A5]/20">
                {listing.sellerName.charAt(0).toUpperCase()}
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#222222]">
                  {listing.sellerName}
                </h3>
                {listing.sellerVerificationStatus === 'VERIFIED' ? (
                  <div className="flex items-center gap-1 text-xs font-bold text-[#15803D]">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Verified Student Account</span>
                  </div>
                ) : (
                  <span className="text-xs text-[#858585]">
                    Registered Student
                  </span>
                )}
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-[#E5E7EB] text-xs text-[#6B7280]">
              <div className="flex items-start gap-2">
                <Building2 className="w-4 h-4 text-[#5423A5] shrink-0 mt-0.5" />
                <span>{listing.institutionName || 'College Campus'}</span>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#5423A5] shrink-0 mt-0.5" />
                <span>
                  Meetup Spot: <strong>{listing.meetingArea}</strong> •{' '}
                  {listing.city} ({listing.district})
                </span>
              </div>
            </div>
          </div>

          {/* Safety Recommendation Notice */}
          <div className="bg-amber-50 rounded-3xl border border-amber-200/80 p-5 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800">
              <ShieldCheck className="w-4 h-4 text-amber-600" />
              <span>Campus Meetup Safety</span>
            </div>
            <p className="text-[11px] text-amber-900 leading-relaxed">
              Always meet in public campus areas (canteen, library gate, main
              gate), inspect the item thoroughly in person, and pay only after
              verifying the product.
            </p>
          </div>
        </div>
      </div>

      {/* Seller's other active listings */}
      {listing.sellerOtherListings && listing.sellerOtherListings.length > 0 && (
        <div className="space-y-4 pt-8 border-t border-slate-200">
          <h2 className="text-base font-bold text-slate-900">
            More listings from this student in {listing.city}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-4">
            {listing.sellerOtherListings.map((item) => (
              <ProductCard key={item.id} listing={item} />
            ))}
          </div>
        </div>
      )}

      {/* Direct Chat & Price Offer Modal */}
      {chatModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <Tag className="w-4 h-4 text-[#5423A5]" />
                  <span>
                    {listing.isNegotiable
                      ? `Chat & Make Offer to ${listing.sellerName}`
                      : `Message ${listing.sellerName}`}
                  </span>
                </h3>
                <p className="text-[11px] text-slate-500 truncate max-w-[280px]">
                  Regarding: {listing.title} • ₹
                  {listing.price.toLocaleString('en-IN')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setChatModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-lg cursor-pointer font-bold p-1"
              >
                ✕
              </button>
            </div>

            {chatSuccess ? (
              <div className="p-6 text-center space-y-2">
                <CheckCircle className="w-10 h-10 text-emerald-500 mx-auto" />
                <h4 className="text-sm font-bold text-slate-900">
                  Message Sent!
                </h4>
                <p className="text-xs text-slate-500">
                  Opening your Chats dashboard to continue the conversation...
                </p>
              </div>
            ) : (
              <form onSubmit={handleSendMessage} className="space-y-4">
                <div className="p-3 bg-indigo-50 border border-indigo-200/80 rounded-2xl flex items-start gap-2.5 text-xs text-indigo-900">
                  <MessageCircle className="w-4 h-4 text-[#5423A5] shrink-0 mt-0.5" />
                  <div className="space-y-0.5 text-[11px] leading-relaxed">
                    <strong className="block font-bold">
                      Direct Campus Chat
                    </strong>
                    <p className="text-indigo-800">
                      Discuss price offers, share your phone number if you want
                      a call back, and agree on a campus meetup spot.
                    </p>
                  </div>
                </div>

                {listing.isNegotiable && (
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs">
                      <label className="font-bold text-slate-800">
                        Your Offer Price (INR ₹) *
                      </label>
                      <span className="text-slate-500 text-[11px]">
                        Listed:{' '}
                        <strong>
                          ₹{listing.price.toLocaleString('en-IN')}
                        </strong>
                      </span>
                    </div>
                    <div className="relative">
                      <IndianRupee className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="number"
                        min="1"
                        max={listing.price}
                        required
                        value={offerPrice}
                        onChange={(e) => {
                          setOfferPrice(e.target.value);
                          if (e.target.value) {
                            setChatMessage(
                              `Hi, I am interested in "${listing.title}". Would you consider ₹${e.target.value}?`
                            );
                          }
                          setNegotiationError('');
                        }}
                        placeholder="e.g. 500"
                        className="w-full text-xs sm:text-sm pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5423A5]/20 focus:border-[#5423A5]"
                      />
                    </div>

                    {listing.price > 50 && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        <span className="text-[10px] text-slate-400 font-semibold">
                          Quick offers:
                        </span>
                        {[0.95, 0.9, 0.85].map((pct) => {
                          const calculated = Math.round(listing.price * pct);
                          const discountPct = Math.round((1 - pct) * 100);
                          return (
                            <button
                              key={pct}
                              type="button"
                              onClick={() => {
                                setOfferPrice(calculated.toString());
                                setChatMessage(
                                  `Hi, I am interested in "${listing.title}". Would you consider ₹${calculated}?`
                                );
                                setNegotiationError('');
                              }}
                              className="text-[10px] font-bold px-2 py-0.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 transition-colors cursor-pointer"
                            >
                              -{discountPct}% (₹{calculated})
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-800">
                    Your Message to Seller *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={chatMessage}
                    onChange={(e) => handleChatMessageChange(e.target.value)}
                    placeholder="Ask about condition, share your phone number, or propose a campus meetup time..."
                    className="w-full text-xs sm:text-sm p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5423A5]/20 focus:border-[#5423A5]"
                  />
                </div>

                {negotiationError && (
                  <div className="p-2.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-[11px] flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                    <span className="font-medium">{negotiationError}</span>
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setChatModalOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSendingMessage || Boolean(negotiationError)}
                    className="px-5 py-2 text-xs font-bold bg-[#5423A5] text-white rounded-xl hover:bg-[#35105F] shadow-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{isSendingMessage ? 'Sending...' : 'Send Message'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Report Listing Modal */}
      {reportModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">
                Report Inappropriate Listing
              </h3>
              <button
                type="button"
                onClick={() => setReportModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            {reportSubmitted ? (
              <div className="p-6 text-center space-y-2">
                <CheckCircle className="w-10 h-10 text-emerald-500 mx-auto" />
                <h4 className="text-sm font-bold text-slate-900">
                  Report Received
                </h4>
                <p className="text-xs text-slate-500">
                  Our moderation team will review this listing shortly.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmitReport} className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Reason for report
                  </label>
                  <select
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    <option value="PROHIBITED_ITEM">
                      Prohibited or Illegal Item
                    </option>
                    <option value="COUNTERFEIT">
                      Counterfeit / Fake Product
                    </option>
                    <option value="SCAM_OR_FRAUD">
                      Suspected Scam or Suspicious Activity
                    </option>
                    <option value="MISLEADING_INFO">
                      Misleading Title or Description
                    </option>
                    <option value="HARASSMENT">
                      Harassment or Offensive Language
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Details (Optional)
                  </label>
                  <textarea
                    rows={3}
                    value={reportDetails}
                    onChange={(e) => setReportDetails(e.target.value)}
                    placeholder="Provide additional context for the state moderation team..."
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setReportModalOpen(false)}
                    className="px-4 py-2 font-semibold text-slate-600"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 font-bold bg-rose-600 text-white rounded-xl hover:bg-rose-700"
                  >
                    Submit Report
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
