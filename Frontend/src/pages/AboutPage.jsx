import React from "react";
import { Link } from "react-router-dom";
import { CloudSun, Compass, Sliders, ArrowRight, ShieldCheck, Heart, Award } from "lucide-react";

export const AboutPage = () => {
  return (
    <div className="space-y-20 pb-20 bg-white">
      {/* 1. PANORAMIC BANNER */}
      <div className="relative h-64 sm:h-80 lg:h-96 w-full overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=2000&q=80"
          alt="About Us Banner"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/25 to-black/60"></div>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4 z-10">
          <span className="text-xs sm:text-sm font-extrabold uppercase tracking-widest text-[#E89520] mb-2 drop-shadow-md">
            Krishna Holidays • Kalol, Gujarat, India
          </span>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight drop-shadow-lg">
            About Us
          </h1>
          <div className="w-16 h-1 bg-[#E89520] rounded-full mt-3 shadow-sm"></div>
        </div>
      </div>

      {/* 2. WHO WE ARE & OUR MISSION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Text Left */}
          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-3">
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Who <span className="text-[#E89520]">We Are?</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Headquartered in Kalol, Gujarat, India, Krishna Holidays is dedicated to creating unforgettable travel experiences for our guests. Our journey began with a simple passion: exploring the beauty of India and the world, and delivering premium holiday services with complete trust.
              </p>
            </div>

            <div className="space-y-3">
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Our <span className="text-[#E89520]">Mission</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                We believe that travel is not just about visiting new places, but about immersing yourself in new cultures, connecting with nature, and creating memories that last a lifetime. With our atomic seat reservation engine, you never have to worry about overbooking.
              </p>
            </div>
          </div>

          {/* Image Right*/}
          <div className="lg:col-span-5 rounded-3xl overflow-hidden shadow-xl">
            <img
              src="https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?auto=format&fit=crop&w=800&q=80"
              alt="Tropical Bay"
              className="w-full h-72 sm:h-96 object-cover"
            />
          </div>
        </div>
      </section>

      {/* 3. SERVICES  */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10 text-center sm:text-left">
          <span className="text-xs font-bold font-serif uppercase tracking-wider text-[#E89520]">
            What we serve
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-1">
            We offer our best services
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm text-left space-y-3">
            <div className="w-12 h-12 rounded-full bg-[#E89520]/15 text-[#E89520] flex items-center justify-center">
              <CloudSun className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Calculate Weather</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Curated seasonal trip recommendations with real-time temperature forecasts.
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm text-left space-y-3">
            <div className="w-12 h-12 rounded-full bg-[#E89520]/15 text-[#E89520] flex items-center justify-center">
              <Compass className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Best Tour Guide</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Accredited English-speaking resident guides who know hidden gems off the beaten path.
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm text-left space-y-3">
            <div className="w-12 h-12 rounded-full bg-[#E89520]/15 text-[#E89520] flex items-center justify-center">
              <Sliders className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Customization</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Flexible dates, custom private villa options, and bespoke sightseeing schedules.
            </p>
          </div>
        </div>
      </section>

    </div>
  );
};


