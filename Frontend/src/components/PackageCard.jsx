import React from "react";
import { Link } from "react-router-dom";
import { MapPin, Clock, Users, Star, ArrowRight, ShieldAlert, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export const PackageCard = ({ pkg, onBookClick }) => {
  const { isAdmin, showToast } = useAuth();
  const isLowStock = pkg.availableSeats > 0 && pkg.availableSeats <= 4;
  const isSoldOut = pkg.availableSeats === 0;

  const handleAction = () => {
    if (isAdmin) {
      showToast("Admins cannot make bookings. Manage this package in Admin Dashboard.", "info");
      return;
    }
    if (onBookClick) onBookClick(pkg);
  };

  return (
    <div className="group bg-white rounded-3xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col h-full">
      {/* Image Thumbnail with Overlay */}
      <div className="relative h-56 w-full overflow-hidden bg-slate-100">
        <img
          src={pkg.images?.[0] || "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80"}
          alt={pkg.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>

        {/* Category Pill */}
        <span className="absolute top-4 left-4 bg-[#E89520] text-white text-[11px] font-bold px-3 py-1 rounded-full shadow-xs uppercase tracking-wider">
          {pkg.category}
        </span>

        {/* Seat Availability Badge */}
        <div className="absolute top-4 right-4">
          {isSoldOut ? (
            <span className="bg-rose-500 text-white text-[11px] font-bold px-3 py-1 rounded-full shadow-sm">
              Sold Out
            </span>
          ) : isLowStock ? (
            <span className="bg-amber-500 text-white text-[11px] font-bold px-3 py-1 rounded-full shadow-sm flex items-center gap-1 animate-pulse">
              <ShieldAlert className="w-3 h-3" /> Only {pkg.availableSeats} Left!
            </span>
          ) : (
            <span className="bg-emerald-600/90 backdrop-blur-md text-white text-[11px] font-semibold px-3 py-1 rounded-full shadow-sm flex items-center gap-1">
              <Users className="w-3 h-3" /> {pkg.availableSeats} Seats
            </span>
          )}
        </div>

        {/* Destination Script Name in Banner Footer */}
        <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-white text-xs font-medium">
          <span className="flex items-center gap-1 font-bold text-sm drop-shadow-md">
            <MapPin className="w-4 h-4 text-[#E89520]" />
            {pkg.destination}
          </span>
          <span className="flex items-center gap-1 bg-black/40 backdrop-blur-md px-2.5 py-0.5 rounded-full text-[11px]">
            <Clock className="w-3 h-3 text-[#E89520]" />
            {pkg.duration} Days
          </span>
        </div>
      </div>

      {/* Card Content */}
      <div className="p-5 flex flex-col flex-1 justify-between space-y-4">
        <div>
          {/* Rating */}
          <div className="flex items-center gap-1.5 mb-2">
            <div className="flex items-center text-[#E89520]">
              <Star className="w-4 h-4 fill-[#E89520]" />
            </div>
            <span className="text-xs font-bold text-slate-800">
              {pkg.rating?.toFixed(1) || "4.8"}
            </span>
            <span className="text-xs text-slate-400">
              ({pkg.numReviews || 24} reviews)
            </span>
          </div>

          {/* Title */}
          <Link to={`/packages/${pkg._id}`}>
            <h3 className="text-base font-bold text-slate-900 group-hover:text-[#E89520] transition line-clamp-1 mb-1.5">
              {pkg.title}
            </h3>
          </Link>

          {/* Description */}
          <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
            {pkg.description}
          </p>
        </div>

        {/* Price & CTA */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between mt-auto">
          <div>
            <span className="text-[10px] text-slate-400 block font-medium">Price</span>
            <div className="flex items-baseline gap-1">
              <span className="text-lg font-black text-slate-900">
                ₹{pkg.price.toLocaleString("en-IN")}
              </span>
              <span className="text-[11px] text-slate-400">/ person</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <Link
              to={`/packages/${pkg._id}`}
              className="text-xs font-semibold text-slate-600 hover:text-[#E89520] px-2.5 py-2 rounded-xl transition"
            >
              Details
            </Link>

            <button
              onClick={handleAction}
              disabled={!isAdmin && isSoldOut}
              className={`text-xs font-bold px-3.5 py-2 rounded-full transition flex items-center gap-1.5 shadow-xs ${
                isAdmin
                  ? "bg-slate-800 hover:bg-slate-900 text-white"
                  : isSoldOut
                  ? "bg-slate-200 text-slate-400 cursor-not-allowed"
                  : "bg-[#E89520] hover:bg-[#E89520] text-white shadow-amber-500/20"
              }`}
            >
              {isAdmin ? "Admin View" : isSoldOut ? "Sold Out" : "Book Now"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};


