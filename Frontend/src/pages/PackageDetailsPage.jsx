import React, { useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  MapPin,
  Clock,
  Users,
  Star,
  CheckCircle2,
  XCircle,
  CreditCard,
  ShieldAlert,
  ArrowLeft,
  Sparkles,
  PhoneCall
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import API from "../services/api";
import { BookingModal } from "../components/BookingModal";
import { useAuth } from "../context/AuthContext";

export const PackageDetailsPage = () => {
  const { id } = useParams();
  const { isAdmin } = useAuth();
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);

  // TanStack Query for Package Details
  const { data: pkgData, isLoading, error } = useQuery({
    queryKey: ["package", id],
    queryFn: async () => {
      const res = await API.get(`/packages/${id}`);
      return res.data;
    }
  });

  const pkg = pkgData?.package;

  if (isLoading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#E89520]"></div>
      </div>
    );
  }

  if (error || !pkg) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-16 h-16 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mx-auto text-2xl font-bold">
          !
        </div>
        <h2 className="text-2xl font-bold text-slate-900">Package Not Found</h2>
        <p className="text-sm text-slate-500">The requested package could not be found or has expired.</p>
        <Link
          to="/packages"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#E89520] text-white text-xs font-bold rounded-full shadow-md"
        >
          <ArrowLeft className="w-4 h-4" /> Back to All Tours
        </Link>
      </div>
    );
  }

  const isSoldOut = pkg.availableSeats === 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 bg-white">
      {/* Navigation Breadcrumb */}
      <div className="flex items-center justify-between text-xs text-slate-500">
        <Link to="/packages" className="inline-flex items-center gap-1.5 hover:text-[#E89520] transition font-medium">
          <ArrowLeft className="w-4 h-4" /> Back to Tours
        </Link>
        <div className="flex items-center gap-2">
          <span className="bg-amber-100 text-[#E89520] font-bold px-3 py-1 rounded-full uppercase text-[10px]">
            {pkg.category}
          </span>
          <span className="bg-slate-100 text-slate-700 font-medium px-3 py-1 rounded-full text-xs">
            {pkg.destination}
          </span>
        </div>
      </div>

      {/* Title & Key Meta */}
      <div className="space-y-2">
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight leading-tight">
          {pkg.title}
        </h1>
        <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-slate-600">
          <span className="flex items-center gap-1 font-bold text-slate-900">
            <MapPin className="w-4 h-4 text-[#E89520]" /> {pkg.destination}
          </span>
          <span>•</span>
          <span className="flex items-center gap-1 font-bold text-slate-900">
            <Clock className="w-4 h-4 text-[#E89520]" /> {pkg.duration} Days / {pkg.duration - 1} Nights
          </span>
          <span>•</span>
          <span className="flex items-center gap-1 text-[#E89520] font-bold">
            <Star className="w-4 h-4 fill-[#E89520]" /> {pkg.rating} ({pkg.numReviews} Verified Reviews)
          </span>
        </div>
      </div>

      {/* Gallery Section */}
      <div className="space-y-3">
        <div className="relative h-[320px] sm:h-[480px] rounded-3xl overflow-hidden bg-slate-100 shadow-md">
          <img
            src={pkg.images?.[activeImageIndex] || pkg.images?.[0]}
            alt={pkg.title}
            className="w-full h-full object-cover transition-all duration-300"
          />
          <div className="absolute top-4 right-4">
            {isSoldOut ? (
              <span className="bg-rose-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-md">
                Sold Out
              </span>
            ) : pkg.availableSeats <= 4 ? (
              <span className="bg-amber-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-md animate-pulse flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5" /> Only {pkg.availableSeats} Seats Left!
              </span>
            ) : (
              <span className="bg-emerald-600 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-md flex items-center gap-1">
                <Users className="w-3.5 h-3.5" /> {pkg.availableSeats} Seats Available
              </span>
            )}
          </div>
        </div>

        {/* Thumbnail Selector */}
        {pkg.images && pkg.images.length > 1 && (
          <div className="flex gap-3 overflow-x-auto pb-2">
            {pkg.images.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setActiveImageIndex(idx)}
                className={`relative w-24 h-16 rounded-xl overflow-hidden shrink-0 border-2 transition ${
                  activeImageIndex === idx ? "border-[#E89520] scale-105 shadow-sm" : "border-transparent opacity-70 hover:opacity-100"
                }`}
              >
                <img src={img} alt={`Thumbnail ${idx}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Grid: Details Left, Booking Card Sticky Right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-start">
        {/* Left Column: Itinerary, Inclusions, Overview */}
        <div className="lg:col-span-2 space-y-10">
          {/* Overview */}
          <section className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-xs space-y-4">
            <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">
              About This Experience
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed font-normal">
              {pkg.description}
            </p>

            {/* Highlights */}
            {pkg.highlights && pkg.highlights.length > 0 && (
              <div className="pt-4 border-t border-slate-100">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                  Trip Highlights
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {pkg.highlights.map((h, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs font-medium text-slate-800">
                      <Sparkles className="w-4 h-4 text-[#E89520] shrink-0" />
                      <span>{h}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Day by Day Itinerary */}
          {pkg.itinerary && pkg.itinerary.length > 0 && (
            <section className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-xs space-y-6">
              <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center justify-between">
                <span>Detailed Day-by-Day Itinerary</span>
                <span className="text-xs font-normal text-slate-400">{pkg.itinerary.length} Days Planned</span>
              </h2>

              <div className="space-y-4">
                {pkg.itinerary.map((item, idx) => (
                  <div key={idx} className="flex gap-4 items-start">
                    <div className="w-10 h-10 rounded-2xl bg-amber-100 text-[#E89520] flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
                      Day {item.day}
                    </div>
                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex-1">
                      <h4 className="text-sm font-bold text-slate-900 mb-1">
                        {item.title}
                      </h4>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Inclusions & Exclusions */}
          <section className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-xs grid grid-cols-1 sm:grid-cols-2 gap-8">
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" /> What's Included
              </h3>
              <ul className="space-y-2">
                {pkg.inclusions?.map((inc, i) => (
                  <li key={i} className="text-xs text-slate-600 flex items-start gap-2">
                    <span className="text-emerald-500 font-bold shrink-0">✓</span>
                    <span>{inc}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <XCircle className="w-4 h-4 text-rose-500" /> What's Excluded
              </h3>
              <ul className="space-y-2">
                {pkg.exclusions?.map((exc, i) => (
                  <li key={i} className="text-xs text-slate-600 flex items-start gap-2">
                    <span className="text-rose-400 font-bold shrink-0">✕</span>
                    <span>{exc}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>

        {/* Right Sticky Booking Checkout Card */}
        <div className="lg:col-span-1 sticky top-24">
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xl space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <span className="text-xs text-slate-400 block font-medium">Package Rate</span>
              <div className="flex items-baseline gap-1 mt-0.5">
                <span className="text-3xl font-extrabold text-slate-900">
                  ₹{pkg.price.toLocaleString("en-IN")}
                </span>
                <span className="text-xs text-slate-500">/ person</span>
              </div>
            </div>

            {/* Availability Alert */}
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">Seat Inventory:</span>
                <span className={`font-bold ${pkg.availableSeats > 0 ? "text-emerald-600" : "text-rose-600"}`}>
                  {pkg.availableSeats > 0 ? `${pkg.availableSeats} of ${pkg.maxSeats} Remaining` : "Sold Out"}
                </span>
              </div>
              <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-[#E89520] h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.min(100, (pkg.availableSeats / (pkg.maxSeats || 20)) * 100)}%`
                  }}
                ></div>
              </div>
            </div>

            {/* Feature Perks */}
            <ul className="space-y-2.5 text-xs text-slate-600 border-b border-slate-100 pb-4">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#E89520]" /> Instant Seat Allocation
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#E89520]" /> Free 48h Cancellation Policy
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#E89520]" /> All Taxes & VAT Included
              </li>
            </ul>

            {/* Book Now Button or Admin Notice */}
            {isAdmin ? (
              <Link
                to="/admin"
                className="w-full py-4 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-full shadow-lg transition flex items-center justify-center gap-2"
              >
                <ShieldAlert className="w-4 h-4 text-[#E89520]" />
                Admin Account (Go to Admin Dashboard)
              </Link>
            ) : (
              <button
                onClick={() => setBookingModalOpen(true)}
                disabled={isSoldOut}
                className={`w-full py-4 text-sm font-bold text-white rounded-full shadow-lg transition flex items-center justify-center gap-2 ${
                  isSoldOut
                    ? "bg-slate-300 text-slate-500 cursor-not-allowed shadow-none"
                    : "bg-[#E89520] hover:bg-[#E89520] shadow-amber-500/20 hover:shadow-amber-500/30"
                }`}
              >
                <CreditCard className="w-4 h-4" />
                {isSoldOut ? "Package Sold Out" : "Reserve Your Seats"}
              </button>
            )}

            <div className="text-center pt-2">
              <p className="text-[11px] text-slate-400">Krishna Holidays • Kalol, Gujarat, India</p>
              <span className="text-xs font-semibold text-[#E89520] flex items-center justify-center gap-1 mt-1 cursor-pointer">
                <PhoneCall className="w-3 h-3" /> Call Us: +91 98250 12345
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Booking Modal */}
      <BookingModal
        pkg={pkg}
        isOpen={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
      />
    </div>
  );
};


