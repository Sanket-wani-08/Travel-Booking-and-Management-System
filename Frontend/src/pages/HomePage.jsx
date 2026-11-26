import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, MapPin, Users, Navigation, CloudSun, Compass, Sliders, ArrowRight } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import API from "../services/api";
import { PackageCard } from "../components/PackageCard";
import { PackageSkeleton } from "../components/LoadingSkeleton";
import { BookingModal } from "../components/BookingModal";

export const HomePage = () => {
  const navigate = useNavigate();

  // Search Bar States
  const [location, setLocation] = useState("");
  const [distance, setDistance] = useState("");
  const [maxPeople, setMaxPeople] = useState("");

  // Booking Modal
  const [selectedPkg, setSelectedPkg] = useState(null);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);

  // TanStack Query for Featured Packages
  const { data: packagesData, isLoading } = useQuery({
    queryKey: ["featuredPackages"],
    queryFn: async () => {
      const res = await API.get("/packages?limit=8&sort=rating-desc");
      return res.data;
    }
  });

  const featuredPackages = packagesData?.packages || [];

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (location.trim()) params.append("search", location.trim());
    navigate(`/packages?${params.toString()}`);
  };

  const handleBookClick = (pkg) => {
    setSelectedPkg(pkg);
    setBookingModalOpen(true);
  };

  return (
    <div className="space-y-24 pb-20 bg-white">
      {/* 1. HERO SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 lg:pt-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Text & Search */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 bg-[#E89520]/15 text-[#E89520] px-4 py-1.5 rounded-full text-xs font-bold font-serif tracking-wide">
              <span>Know Before You Go</span>
              <span className="text-base">🌍</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-tight">
              Traveling opens the door to creating{" "}
              <span className="text-[#E89520]">memories</span>
            </h1>

            <p className="text-sm sm:text-base text-slate-500 max-w-xl leading-relaxed">
              Based in Kalol, Gujarat, India, Krishna Holidays takes you across top global and domestic destinations with verified seat availability and transparent all-inclusive packages.
            </p>

            {/* Floating Search Bar (Figma Style: Location, Distance, Max People + Search Button) */}
            <div className="pt-4">
              <form
                onSubmit={handleSearch}
                className="bg-white p-3 rounded-full shadow-xl border border-slate-100 flex flex-col sm:flex-row items-center gap-2 max-w-2xl"
              >
                {/* Location */}
                <div className="flex items-center gap-2.5 px-4 py-2 flex-1 w-full border-b sm:border-b-0 sm:border-r border-slate-100">
                  <MapPin className="w-5 h-5 text-[#E89520] shrink-0" />
                  <div className="w-full text-left">
                    <span className="block text-[10px] font-bold text-slate-400 uppercase">
                      Location
                    </span>
                    <input
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="Where are you going?"
                      className="w-full text-xs font-semibold text-slate-800 placeholder-slate-400 focus:outline-none bg-transparent"
                    />
                  </div>
                </div>

                {/* Distance */}
                <div className="flex items-center gap-2.5 px-4 py-2 w-full sm:w-36 border-b sm:border-b-0 sm:border-r border-slate-100">
                  <Navigation className="w-5 h-5 text-[#E89520] shrink-0" />
                  <div className="w-full text-left">
                    <span className="block text-[10px] font-bold text-slate-400 uppercase">
                      Distance
                    </span>
                    <input
                      type="text"
                      value={distance}
                      onChange={(e) => setDistance(e.target.value)}
                      placeholder="k/m"
                      className="w-full text-xs font-semibold text-slate-800 placeholder-slate-400 focus:outline-none bg-transparent"
                    />
                  </div>
                </div>

                {/* Max People */}
                <div className="flex items-center gap-2.5 px-4 py-2 w-full sm:w-36">
                  <Users className="w-5 h-5 text-[#E89520] shrink-0" />
                  <div className="w-full text-left">
                    <span className="block text-[10px] font-bold text-slate-400 uppercase">
                      Max People
                    </span>
                    <input
                      type="number"
                      min="1"
                      value={maxPeople}
                      onChange={(e) => setMaxPeople(e.target.value)}
                      placeholder="0"
                      className="w-full text-xs font-semibold text-slate-800 placeholder-slate-400 focus:outline-none bg-transparent"
                    />
                  </div>
                </div>

                {/* Orange Search Button */}
                <button
                  type="submit"
                  className="w-full sm:w-12 h-12 bg-[#E89520] hover:bg-[#E89520] text-white rounded-full flex items-center justify-center shadow-lg shadow-amber-500/30 transition shrink-0 transform hover:scale-105"
                  aria-label="Search Packages"
                >
                  <Search className="w-5 h-5" />
                </button>
              </form>
            </div>
          </div>

          {/* Right 3 Tall Vertical Preview Cards (Figma Hero) */}
          <div className="lg:col-span-5 grid grid-cols-3 gap-3 sm:gap-4 items-center">
            <div className="rounded-2xl sm:rounded-3xl overflow-hidden shadow-lg h-64 sm:h-80 -translate-y-4">
              <img
                src="https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80"
                alt="Mountain Hiker"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="rounded-2xl sm:rounded-3xl overflow-hidden shadow-lg h-72 sm:h-96">
              <img
                src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80"
                alt="Tropical Island"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="rounded-2xl sm:rounded-3xl overflow-hidden shadow-lg h-64 sm:h-80 translate-y-4">
              <img
                src="https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=600&q=80"
                alt="Dubai Skyline"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. "WHAT WE SERVE" -> "WE OFFER OUR BEST SERVICES"  */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-center">
          <div>
            <span className="text-xs font-bold font-serif uppercase tracking-wider text-[#E89520]">
              What we serve
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-1">
              We offer our best services
            </h2>
          </div>

          {/* Service Card 1: Calculate Weather */}
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition text-left space-y-3">
            <div className="w-12 h-12 rounded-full bg-[#E89520]/15 text-[#E89520] flex items-center justify-center">
              <CloudSun className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Calculate Weather</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Real-time climate analytics and seasonal forecasts for every booking.
            </p>
          </div>

          {/* Service Card 2: Best Tour Guide */}
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition text-left space-y-3">
            <div className="w-12 h-12 rounded-full bg-[#E89520]/15 text-[#E89520] flex items-center justify-center">
              <Compass className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Best Tour Guide</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Certified multilingual local storytellers and expert mountaineers.
            </p>
          </div>

          {/* Service Card 3: Customization */}
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition text-left space-y-3">
            <div className="w-12 h-12 rounded-full bg-[#E89520]/15 text-[#E89520] flex items-center justify-center">
              <Sliders className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Customization</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Tailor-made itineraries, private villa upgrades, and flexible bookings.
            </p>
          </div>
        </div>
      </section>

      {/* 3. "EXPLORE" -> "OUR FEATURED TOURS" */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-8 gap-4">
          <div>
            <span className="text-xs font-bold font-serif uppercase tracking-wider text-[#E89520]">
              Explore
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-1">
              Our featured tours
            </h2>
          </div>
          <Link
            to="/packages"
            className="text-xs font-bold text-[#E89520] hover:text-[#E89520] flex items-center gap-1.5 transition"
          >
            Explore All Tours <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Tour Packages Grid with TanStack Query Loading State */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <PackageSkeleton />
            <PackageSkeleton />
            <PackageSkeleton />
            <PackageSkeleton />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredPackages.map((pkg) => (
              <PackageCard key={pkg._id} pkg={pkg} onBookClick={handleBookClick} />
            ))}
          </div>
        )}
      </section>

      {/* 4. "EXPERIENCE" -> "WITH OUR ALL EXPERIENCE WE WILL SERVE YOU"  */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Text & Stats */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-block bg-[#E89520]/15 text-[#E89520] px-4 py-1 rounded-full text-xs font-bold font-serif">
              Experience
            </div>

            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight leading-tight">
              With our all experience <br />
              we will serve you
            </h2>

            <p className="text-xs sm:text-sm text-slate-500 max-w-lg leading-relaxed">
              Proudly serving thousands of happy travellers from Kalol and across Gujarat with seamless vacations, honeymoon packages, and mountain treks.
            </p>

            {/* 3 Orange Stat Blocks from  */}
            <div className="grid grid-cols-3 gap-4 pt-4 max-w-md">
              <div className="bg-[#E89520] text-white p-4 rounded-2xl text-center shadow-lg shadow-amber-500/20">
                <span className="text-2xl sm:text-3xl font-extrabold block">12k+</span>
                <span className="text-[11px] font-medium opacity-90 block mt-1">
                  Successful Trips
                </span>
              </div>

              <div className="bg-[#E89520] text-white p-4 rounded-2xl text-center shadow-lg shadow-amber-500/20">
                <span className="text-2xl sm:text-3xl font-extrabold block">2k+</span>
                <span className="text-[11px] font-medium opacity-90 block mt-1">
                  Regular Clients
                </span>
              </div>

              <div className="bg-[#E89520] text-white p-4 rounded-2xl text-center shadow-lg shadow-amber-500/20">
                <span className="text-2xl sm:text-3xl font-extrabold block">15+</span>
                <span className="text-[11px] font-medium opacity-90 block mt-1">
                  Years Experience
                </span>
              </div>
            </div>
          </div>

          {/* Right Image: Traveller in Orange Circle Graphic */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-72 h-72 sm:w-80 sm:h-80">
              <div className="absolute inset-0 rounded-full border-4 border-[#E89520] scale-105"></div>
              <div className="w-full h-full rounded-full overflow-hidden shadow-2xl relative z-10">
                <img
                  src="https://images.unsplash.com/photo-1527631746610-bca00a040d60?auto=format&fit=crop&w=800&q=80"
                  alt="Traveller with hat and luggage"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. "GALLERY" -> "VISIT OUR CUSTOMERS TOUR GALLERY" */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <div className="inline-block bg-[#E89520]/15 text-[#E89520] px-4 py-1 rounded-full text-xs font-bold font-serif mb-2">
            Gallery
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Visit our customers tour gallery
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          <div className="h-44 sm:h-56 rounded-2xl overflow-hidden shadow-sm">
            <img
              src="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=600&q=80"
              alt="Mountain trek"
              className="w-full h-full object-cover hover:scale-105 transition duration-300"
            />
          </div>
          <div className="h-44 sm:h-56 rounded-2xl overflow-hidden shadow-sm">
            <img
              src="https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=600&q=80"
              alt="Goa beach"
              className="w-full h-full object-cover hover:scale-105 transition duration-300"
            />
          </div>
          <div className="h-44 sm:h-56 rounded-2xl overflow-hidden shadow-sm">
            <img
              src="https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=600&q=80"
              alt="Bali rice terrace"
              className="w-full h-full object-cover hover:scale-105 transition duration-300"
            />
          </div>
          <div className="h-44 sm:h-56 rounded-2xl overflow-hidden shadow-sm">
            <img
              src="https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=600&q=80"
              alt="Maldives ocean"
              className="w-full h-full object-cover hover:scale-105 transition duration-300"
            />
          </div>
        </div>
      </section>

      {/* 6. "FANS LOVE" -> "WHAT OUR FANS SAY ABOUT US" */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <div className="inline-block bg-[#E89520]/15 text-[#E89520] px-4 py-1 rounded-full text-xs font-bold font-serif mb-2">
            Fans Love
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            What our fans say about us
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-slate-50/80 p-6 rounded-3xl border border-slate-100 space-y-4">
            <p className="text-xs text-slate-600 leading-relaxed italic">
              "Booking our honeymoon trip from Kalol to Bali on Krishna Holidays was the smoothest experience. The villa with the private pool was exactly as shown!"
            </p>
            <div className="flex items-center gap-3">
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80"
                alt="Sarah"
                className="w-10 h-10 rounded-full object-cover"
              />
              <div>
                <h4 className="text-xs font-bold text-slate-900">Pooja Patel</h4>
                <span className="text-[10px] text-slate-400">Kalol, Gujarat</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-50/80 p-6 rounded-3xl border border-slate-100 space-y-4">
            <p className="text-xs text-slate-600 leading-relaxed italic">
              "The real-time seat availability indicator prevents any double booking. Reserved 4 seats for our family trip to Swiss Alps without hassle."
            </p>
            <div className="flex items-center gap-3">
              <img
                src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80"
                alt="John"
                className="w-10 h-10 rounded-full object-cover"
              />
              <div>
                <h4 className="text-xs font-bold text-slate-900">Rahul Shah</h4>
                <span className="text-[10px] text-slate-400">Ahmedabad, Gujarat</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-50/80 p-6 rounded-3xl border border-slate-100 space-y-4">
            <p className="text-xs text-slate-600 leading-relaxed italic">
              "Top notch service, transparent billing, and instant printable travel vouchers. Best travel agency in North Gujarat!"
            </p>
            <div className="flex items-center gap-3">
              <img
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80"
                alt="Michael"
                className="w-10 h-10 rounded-full object-cover"
              />
              <div>
                <h4 className="text-xs font-bold text-slate-900">Jayesh Prajapati</h4>
                <span className="text-[10px] text-slate-400">Gandhinagar, Gujarat</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Booking Modal */}
      <BookingModal
        pkg={selectedPkg}
        isOpen={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
      />
    </div>
  );
};


