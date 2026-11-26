import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, MapPin, ArrowUpDown } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import API from "../services/api";
import { PackageCard } from "../components/PackageCard";
import { PackageSkeleton } from "../components/LoadingSkeleton";
import { BookingModal } from "../components/BookingModal";

export const PackagesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Search & Filter states
  const [searchTerm, setSearchTerm] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "all");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");
  const [maxDuration, setMaxDuration] = useState(searchParams.get("duration") || "");
  const [availabilityOnly, setAvailabilityOnly] = useState(
    searchParams.get("availability") === "true"
  );
  const [sort, setSort] = useState(searchParams.get("sort") || "newest");
  const [page, setPage] = useState(parseInt(searchParams.get("page"), 10) || 1);

  // Booking Modal
  const [selectedPkg, setSelectedPkg] = useState(null);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);

  // Debounced search
  const [debouncedSearch, setDebouncedSearch] = useState(searchTerm);
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 400);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  // TanStack Query for Tour Packages
  const { data: packagesData, isLoading } = useQuery({
    queryKey: [
      "packages",
      debouncedSearch,
      category,
      minPrice,
      maxPrice,
      maxDuration,
      availabilityOnly,
      sort,
      page
    ],
    queryFn: async () => {
      const queryParams = new URLSearchParams();
      if (debouncedSearch.trim()) queryParams.append("search", debouncedSearch.trim());
      if (category !== "all") queryParams.append("category", category);
      if (minPrice) queryParams.append("minPrice", minPrice);
      if (maxPrice) queryParams.append("maxPrice", maxPrice);
      if (maxDuration) queryParams.append("duration", maxDuration);
      if (availabilityOnly) queryParams.append("availability", "true");
      if (sort) queryParams.append("sort", sort);
      queryParams.append("page", page);
      queryParams.append("limit", 8);

      setSearchParams(queryParams, { replace: true });

      const res = await API.get(`/packages?${queryParams.toString()}`);
      return res.data;
    }
  });

  const packages = packagesData?.packages || [];
  const total = packagesData?.total || 0;
  const totalPages = packagesData?.totalPages || 1;

  const handleClearFilters = () => {
    setSearchTerm("");
    setCategory("all");
    setMinPrice("");
    setMaxPrice("");
    setMaxDuration("");
    setAvailabilityOnly(false);
    setSort("newest");
    setPage(1);
  };

  const categories = [
    "all",
    "Beach",
    "Honeymoon",
    "Mountain",
    "Adventure",
    "Luxury",
    "Heritage",
    "Wildlife"
  ];

  const handleBookClick = (pkg) => {
    setSelectedPkg(pkg);
    setBookingModalOpen(true);
  };

  return (
    <div className="space-y-16 pb-20 bg-white">
      {/* 1. PANORAMIC HEADER BANNER (Matching Figma 'All Tours') */}
      <div className="relative h-64 sm:h-80 lg:h-96 w-full overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=2000&q=80"
          alt="All Tours Banner"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/25 to-black/60"></div>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4 z-10">
          <span className="text-xs sm:text-sm font-extrabold uppercase tracking-widest text-[#E89520] mb-2 drop-shadow-md">
            Explore Handcrafted Destinations
          </span>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight drop-shadow-lg">
            All Tours
          </h1>
          <div className="w-16 h-1 bg-[#E89520] rounded-full mt-3 shadow-sm"></div>
        </div>
      </div>

      {/* 2. FLOATING SEARCH BAR (From Figma 'tours') */}
      <div className="max-w-4xl mx-auto px-4 -mt-10 sm:-mt-12 relative z-20">
        <div className="bg-white p-3 rounded-full shadow-2xl border border-slate-100 flex flex-col sm:flex-row items-center gap-2">
          <div className="flex items-center gap-2.5 px-4 py-2 flex-1 w-full border-b sm:border-b-0 sm:border-r border-slate-100">
            <MapPin className="w-5 h-5 text-[#E89520] shrink-0" />
            <div className="w-full text-left">
              <span className="block text-[10px] font-bold text-slate-400 uppercase">
                Location
              </span>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPage(1);
                }}
                placeholder="Where are you going?"
                className="w-full text-xs font-semibold text-slate-800 placeholder-slate-400 focus:outline-none bg-transparent"
              />
            </div>
          </div>

          <div className="flex items-center gap-2.5 px-4 py-2 w-full sm:w-44 border-b sm:border-b-0 sm:border-r border-slate-100">
            <span className="text-[#E89520] font-bold text-sm">₹</span>
            <div className="w-full text-left">
              <span className="block text-[10px] font-bold text-slate-400 uppercase">
                Max Price
              </span>
              <input
                type="number"
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(e.target.value);
                  setPage(1);
                }}
                placeholder="e.g. 50000"
                className="w-full text-xs font-semibold text-slate-800 placeholder-slate-400 focus:outline-none bg-transparent"
              />
            </div>
          </div>

          <button
            type="button"
            className="w-full sm:w-12 h-12 bg-[#E89520] hover:bg-[#E89520] text-white rounded-full flex items-center justify-center shadow-lg shadow-amber-500/30 transition shrink-0"
            aria-label="Search"
          >
            <Search className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* 3. MAIN CONTENT: FILTERS & TOURS GRID (From Figma 'tours') */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <span className="text-xs font-bold font-serif uppercase tracking-wider text-[#E89520]">
              Explore Destinations
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Our Featured Tours
            </h2>
          </div>

          {/* Sort Selector */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700">
              <ArrowUpDown className="w-4 h-4 text-[#E89520]" />
              <select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
                className="bg-transparent focus:outline-none cursor-pointer"
              >
                <option value="newest">Sort: Newest</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating-desc">Rating: Highest</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Pills Filter */}
        <div className="flex flex-wrap gap-2 items-center">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => {
                setCategory(cat);
                setPage(1);
              }}
              className={`text-xs px-4 py-2 rounded-full font-bold transition ${
                category === cat
                  ? "bg-[#E89520] text-white shadow-md shadow-amber-500/20"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {cat === "all" ? "All Tours" : cat}
            </button>
          ))}
          {(category !== "all" || searchTerm || maxPrice) && (
            <button
              onClick={handleClearFilters}
              className="text-xs font-bold text-slate-400 hover:text-rose-500 px-3 py-1 transition"
            >
              Clear Filters
            </button>
          )}
        </div>

        {/* Tours Grid with TanStack Query */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <PackageSkeleton />
            <PackageSkeleton />
            <PackageSkeleton />
            <PackageSkeleton />
          </div>
        ) : packages.length === 0 ? (
          <div className="bg-slate-50 rounded-3xl p-12 text-center border border-slate-100 space-y-4">
            <div className="w-16 h-16 rounded-full bg-amber-100 text-[#E89520] flex items-center justify-center mx-auto text-2xl">
              ✈️
            </div>
            <h3 className="text-lg font-bold text-slate-900">No tours match your criteria</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Try adjusting your search keyword or selected category.
            </p>
            <button
              onClick={handleClearFilters}
              className="px-5 py-2.5 bg-[#E89520] text-white text-xs font-bold rounded-full shadow-md"
            >
              Show All Tours
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {packages.map((pkg) => (
                <PackageCard key={pkg._id} pkg={pkg} onBookClick={handleBookClick} />
              ))}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-6">
                <button
                  onClick={() => setPage((p) => Math.max(p - 1, 1))}
                  disabled={page === 1}
                  className="px-4 py-2 border border-slate-200 rounded-full text-xs font-bold text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 transition"
                >
                  Previous
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={`w-8 h-8 rounded-full text-xs font-bold transition ${
                      page === p
                        ? "bg-[#E89520] text-white shadow-md shadow-amber-500/20"
                        : "border border-slate-200 text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {p}
                  </button>
                ))}

                <button
                  onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                  disabled={page === totalPages}
                  className="px-4 py-2 border border-slate-200 rounded-full text-xs font-bold text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 transition"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Booking Modal */}
      <BookingModal
        pkg={selectedPkg}
        isOpen={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
      />
    </div>
  );
};


