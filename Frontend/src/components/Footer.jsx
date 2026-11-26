import React from "react";
import { Link } from "react-router-dom";
import { Plane, MapPin, Mail, Phone } from "lucide-react";

export const Footer = () => {
  return (
    <footer className="bg-white text-slate-600 pt-16 pb-8 border-t border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-slate-100">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-1">
              <span className="text-2xl font-black text-slate-900 tracking-tight flex items-center">
                KRISHNA<span className="text-[#E89520]">HOLIDAYS</span>
                <Plane className="w-5 h-5 text-[#E89520] ml-0.5 -mt-3 rotate-45" />
              </span>
            </Link>
            <p className="text-xs text-slate-500 max-w-sm leading-relaxed">
              Krishna Holidays is your premier travel partner based in Kalol, Gujarat, India, offering handcrafted domestic and international tours with guaranteed seat availability.
            </p>

            {/* Orange Circular Social Media Icons (Figma Style) */}
            <div className="flex items-center space-x-3 pt-2">
              <a
                href="#youtube"
                className="w-8 h-8 rounded-full bg-[#E89520] hover:bg-[#E89520] text-white flex items-center justify-center font-bold text-xs transition"
                aria-label="YouTube"
              >
                ▶
              </a>
              <a
                href="#twitter"
                className="w-8 h-8 rounded-full bg-[#E89520] hover:bg-[#E89520] text-white flex items-center justify-center font-bold text-xs transition"
                aria-label="Twitter"
              >
                𝕏
              </a>
              <a
                href="#facebook"
                className="w-8 h-8 rounded-full bg-[#E89520] hover:bg-[#E89520] text-white flex items-center justify-center font-bold text-xs transition"
                aria-label="Facebook"
              >
                f
              </a>
              <a
                href="#instagram"
                className="w-8 h-8 rounded-full bg-[#E89520] hover:bg-[#E89520] text-white flex items-center justify-center font-bold text-xs transition"
                aria-label="Instagram"
              >
                📷
              </a>
            </div>
          </div>

          {/* Discover Links */}
          <div>
            <h4 className="text-sm font-bold text-slate-900 mb-4 tracking-tight">
              Discover
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link to="/" className="hover:text-[#E89520] transition">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#E89520] transition">
                  About
                </Link>
              </li>
              <li>
                <Link to="/packages" className="hover:text-[#E89520] transition">
                  Tours
                </Link>
              </li>
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-bold text-slate-900 mb-4 tracking-tight">
              Quick Links
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <a href="#gallery" className="hover:text-[#E89520] transition">
                  Gallery
                </a>
              </li>
              <li>
                <Link to="/login" className="hover:text-[#E89520] transition">
                  Login
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-[#E89520] transition">
                  Register
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-sm font-bold text-slate-900 mb-4 tracking-tight">
              Contact
            </h4>
            <ul className="space-y-3 text-xs text-slate-600">
              <li className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#E89520] shrink-0" />
                <span>Address : Kalol, Gujarat, India</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#E89520] shrink-0" />
                <span>Email : info@krishnaholidays.com</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#E89520] shrink-0" />
                <span>Phone : +91 98250 12345</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="pt-8 text-center text-xs text-slate-400">
          <p>© {new Date().getFullYear()} Krishna Holidays. All Rights Reserved.</p>
        </div>
      </div>
    </footer>
  );
};


