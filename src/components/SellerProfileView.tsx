import React, { useState, useEffect } from "react";
import { 
  Star, X, MessageSquare, Phone, ShieldCheck, Calendar, 
  MapPin, ChevronRight, Award, Package, CheckCircle, Image as ImageIcon
} from "lucide-react";
import { User, SparePart, SellerReview } from "../types";
import { fetchSellerReviews, fetchUserProfile } from "../lib/firebase";
import SellerReviewsView from "./SellerReviewsView";

interface SellerProfileViewProps {
  key?: string;
  sellerId: string;
  sellerName: string;
  currentUser: User | null;
  onClose: () => void;
  onStartChat?: (part: SparePart) => void;
  allParts: SparePart[];
  onSelectPart?: (part: SparePart) => void;
}

export default function SellerProfileView({
  sellerId,
  sellerName,
  currentUser,
  onClose,
  onStartChat,
  allParts,
  onSelectPart
}: SellerProfileViewProps) {
  const [reviews, setReviews] = useState<SellerReview[]>([]);
  const [sellerProfile, setSellerProfile] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [showReviewsOverlay, setShowReviewsOverlay] = useState(false);

  useEffect(() => {
    const loadProfileData = async () => {
      setLoading(true);
      try {
        const [reviewsData, profileData] = await Promise.all([
          fetchSellerReviews(sellerId),
          fetchUserProfile(sellerId)
        ]);
        setReviews(reviewsData);
        setSellerProfile(profileData);
      } catch (err) {
        console.error("Failed to load seller profile data:", err);
      } finally {
        setLoading(false);
      }
    };

    loadProfileData();

    const handleReviewsUpdated = async () => {
      try {
        const reviewsData = await fetchSellerReviews(sellerId);
        setReviews(reviewsData);
      } catch (err) {
        console.warn("Failed to reload reviews:", err);
      }
    };

    window.addEventListener("autoparts_reviews_updated", handleReviewsUpdated);
    return () => {
      window.removeEventListener("autoparts_reviews_updated", handleReviewsUpdated);
    };
  }, [sellerId]);

  // Statistics calculations
  const sellerParts = allParts.filter(p => p.sellerId === sellerId);
  const activeAds = sellerParts.filter(p => !p.sold);
  const soldAds = sellerParts.filter(p => p.sold);

  const totalReviews = reviews.length;
  const averageRating = totalReviews > 0 
    ? parseFloat((reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews).toFixed(1))
    : 0;

  const getJoinedDate = () => {
    const ts = sellerProfile?.createdAt || (sellerParts.length > 0 ? sellerParts[sellerParts.length - 1].createdAt : null);
    if (ts) {
      try {
        const date = new Date(ts);
        return date.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
      } catch (e) {
        return "January 2026";
      }
    }
    return "January 2026";
  };

  const getInitials = (name: string) => {
    return name.trim().split(" ").slice(0, 2).map(n => n[0]).join("").toUpperCase();
  };

  const getAvatarGradient = (id: string) => {
    const colors = [
      "from-indigo-500 to-sky-500",
      "from-violet-600 to-indigo-600",
      "from-teal-500 to-emerald-500",
      "from-pink-500 to-rose-500",
      "from-amber-500 to-orange-500"
    ];
    const index = id.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0) % colors.length;
    return colors[index];
  };

  const refPart = activeAds[0] || sellerParts[0];

  const handlePartClick = (part: SparePart) => {
    if (onSelectPart) {
      onSelectPart(part);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-50 flex flex-col z-45 animate-in fade-in duration-200" id="seller-profile-view-root">
      {/* Top Header */}
      <div className="bg-slate-900 text-white py-4 px-4 flex flex-row items-center justify-between shadow-md sticky top-0 z-10">
        <div className="flex flex-row items-center gap-2">
          <ShieldCheck size={16} className="text-indigo-400" />
          <div>
            <span className="text-[8px] font-black tracking-widest text-indigo-400 uppercase block">Verified Seller</span>
            <h2 className="text-sm font-extrabold text-white mt-0.5">Seller Profile</h2>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-full transition-colors cursor-pointer"
          id="close-profile-view-btn"
        >
          <X size={15} />
        </button>
      </div>

      <div className="flex-1 pb-24 overflow-y-auto max-w-2xl mx-auto w-full">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-3">
            <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block">Fetching Profile...</span>
          </div>
        ) : (
          <div className="space-y-4 py-4">
            
            {/* Seller Info Card */}
            <div className="bg-white p-5 border-b border-slate-100 shadow-sm flex flex-col items-center text-center">
              <div className={`w-20 h-20 bg-gradient-to-tr ${getAvatarGradient(sellerId)} rounded-full flex items-center justify-center text-white font-black text-2xl shadow-md border-2 border-white`}>
                <span>{getInitials(sellerName)}</span>
              </div>
              
              <div className="mt-3 flex flex-row items-center gap-1.5 justify-center">
                <h3 className="text-lg font-black text-slate-800 tracking-tight">{sellerName}</h3>
                <ShieldCheck size={14} className="text-indigo-600" />
              </div>

              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-1 flex flex-row items-center gap-1 justify-center">
                <Award size={12} className="text-amber-500" />
                Verified Autoparts Seller
              </span>

              <div className="mt-3 flex flex-row items-center gap-4 text-xs text-slate-500 font-semibold justify-center">
                <div className="flex flex-row items-center gap-1">
                  <Calendar size={13} className="text-slate-400" />
                  <span className="text-xs text-slate-500">Joined {getJoinedDate()}</span>
                </div>
                <div className="flex flex-row items-center gap-1">
                  <MapPin size={13} className="text-slate-400" />
                  <span className="text-xs text-slate-500">{sellerProfile?.district || refPart?.district || "All India"}, {sellerProfile?.state || refPart?.state || ""}</span>
                </div>
              </div>
            </div>

            {/* Quick Stats Grid */}
            <div className="px-4">
              <div className="grid grid-cols-3 gap-3">
                
                {/* Rating Block */}
                <button
                  onClick={() => setShowReviewsOverlay(true)}
                  className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-xs flex flex-col items-center text-center hover:bg-slate-50 transition-colors cursor-pointer"
                  id="profile-reviews-btn"
                >
                  <div className="flex flex-row items-center gap-0.5 text-amber-500">
                    <Star size={14} className="fill-current text-amber-500" />
                    <span className="text-sm font-black text-slate-800">{averageRating > 0 ? averageRating : "N/A"}</span>
                  </div>
                  <span className="text-[9px] text-slate-400 font-extrabold uppercase mt-1 block">
                    {totalReviews > 0 ? `${totalReviews} Reviews` : "No Reviews"}
                  </span>
                </button>

                {/* Active Ads Block */}
                <div className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-xs flex flex-col items-center text-center">
                  <span className="text-sm font-black text-slate-800 block">{activeAds.length}</span>
                  <span className="text-[9px] text-slate-400 font-extrabold uppercase mt-1 flex flex-row items-center gap-0.5 justify-center">
                    <Package size={10} className="text-indigo-500" />
                    Active Ads
                  </span>
                </div>

                {/* Sold Ads Block */}
                <div className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-xs flex flex-col items-center text-center">
                  <span className="text-sm font-black text-slate-800 block">{soldAds.length}</span>
                  <span className="text-[9px] text-slate-400 font-extrabold uppercase mt-1 flex flex-row items-center gap-0.5 justify-center">
                    <CheckCircle size={10} className="text-teal-500" />
                    Sold Ads
                  </span>
                </div>

              </div>
            </div>

            {/* Tap Ratings & Reviews shortcut */}
            <div className="px-4">
              <button 
                onClick={() => setShowReviewsOverlay(true)}
                className="w-full bg-indigo-50/60 hover:bg-indigo-50 p-3 rounded-2xl flex flex-row items-center justify-between border border-indigo-100/40 text-left transition-colors cursor-pointer"
                id="profile-ratings-shortcut"
              >
                <div className="flex flex-row items-center gap-2">
                  <Star size={15} className="text-indigo-600 fill-indigo-600/25" />
                  <div>
                    <span className="text-xs font-black text-indigo-900 block">Ratings & Reviews</span>
                    <span className="text-[10px] text-indigo-600 font-bold mt-0.5 block">Click to read honest feedback and write a review</span>
                  </div>
                </div>
                <ChevronRight size={15} className="text-indigo-500" />
              </button>
            </div>

            {/* Quick Contact Panel */}
            <div className="px-4">
              <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col gap-3">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Contact Seller</span>
                
                <div className="flex flex-row gap-2">
                  {onStartChat && refPart && (
                    <button
                      onClick={() => {
                        if (refPart.sold) return;
                        onStartChat(refPart);
                        onClose();
                      }}
                      disabled={refPart.sold}
                      className="flex-1 bg-teal-600 hover:bg-teal-700 disabled:bg-slate-200 text-white font-extrabold py-3 px-4 rounded-xl text-xs flex flex-row items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer"
                      id="profile-chat-action-btn"
                    >
                      <MessageSquare size={14} className="text-white" />
                      <span>Chat Now</span>
                    </button>
                  )}

                  {refPart?.contactPhone && (
                    <a
                      href={`tel:${refPart.contactPhone}`}
                      className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-sm text-center transition-all cursor-pointer"
                      id="profile-call-action-btn"
                    >
                      <Phone size={13} className="text-white" />
                      <span>Call Seller</span>
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Seller Ads listings list */}
            <div className="px-4 space-y-3">
              <div className="flex flex-row justify-between items-center">
                <span className="text-xs font-extrabold text-slate-800 uppercase tracking-wider block">
                  Listings from this Seller ({sellerParts.length})
                </span>
              </div>

              {sellerParts.length === 0 ? (
                <div className="bg-white p-8 rounded-2xl border border-slate-100 text-center flex flex-col items-center justify-center space-y-2">
                  <Package size={24} className="text-slate-300" />
                  <span className="text-xs text-slate-400 font-bold block">No listed spare parts found.</span>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {sellerParts.map((part) => (
                    <div
                      key={part.id}
                      onClick={() => handlePartClick(part)}
                      className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-xs flex flex-col relative cursor-pointer hover:border-slate-300 transition-all"
                      id={`seller-part-card-${part.id}`}
                    >
                      <div className="h-24 w-full bg-slate-100 relative overflow-hidden">
                        {part.imageUrl ? (
                          <img
                            src={part.imageUrl}
                            alt={part.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-slate-900 flex flex-col items-center justify-center text-indigo-400 p-2">
                            <ImageIcon size={18} className="text-indigo-400" />
                            <span className="text-[8px] font-bold uppercase text-center text-indigo-400 block truncate w-full">
                              {part.partName || part.category}
                            </span>
                          </div>
                        )}

                        {part.sold && (
                          <div className="absolute inset-0 bg-slate-950/60 flex items-center justify-center z-10">
                            <span className="text-[8px] font-black tracking-widest text-white bg-rose-600 px-1.5 py-0.5 rounded uppercase">
                              SOLD
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="p-2 flex-1 flex flex-col justify-between space-y-1 bg-white">
                        <div>
                          <h4 className="text-[11px] font-bold text-slate-800 truncate">
                            {part.title}
                          </h4>
                          <span className="text-[9px] text-slate-400 mt-0.5 font-medium block truncate">
                            {part.carBrand} • {part.carModel}
                          </span>
                        </div>
                        <div className="flex flex-row justify-between items-center pt-1 border-t border-slate-100">
                          <span className="text-xs font-black text-indigo-600">
                            ₹{part.price.toLocaleString("en-IN")}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        )}
      </div>

      {/* Ratings & Reviews Overlay */}
      {showReviewsOverlay && (
        <SellerReviewsView
          sellerId={sellerId}
          sellerName={sellerName}
          currentUser={currentUser}
          onClose={() => setShowReviewsOverlay(false)}
          currentPart={refPart}
        />
      )}
    </div>
  );
}
