import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  User,
  Calendar,
  MapPin,
  Clock,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  Plane
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../context/AuthContext";
import API from "../services/api";
import { TableSkeleton } from "../components/LoadingSkeleton";

export const UserDashboardPage = () => {
  const { user, showToast } = useAuth();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("bookings");
  const [selectedBooking, setSelectedBooking] = useState(null);

  // TanStack Query for User Bookings
  const { data: bookingsData, isLoading } = useQuery({
    queryKey: ["myBookings"],
    queryFn: async () => {
      const res = await API.get("/bookings/my");
      return res.data;
    }
  });

  const bookings = bookingsData?.bookings || [];

  // TanStack Query Mutation for Cancel Booking
  const cancelMutation = useMutation({
    mutationFn: async (bookingId) => {
      const res = await API.patch(`/bookings/${bookingId}/cancel`);
      return res.data;
    },
    onSuccess: (data, bookingId) => {
      queryClient.invalidateQueries({ queryKey: ["myBookings"] });
      queryClient.invalidateQueries({ queryKey: ["packages"] });
      queryClient.invalidateQueries({ queryKey: ["adminDashboard"] });
      showToast("Booking cancelled successfully and seats released.", "info");
      if (selectedBooking && selectedBooking._id === bookingId) {
        setSelectedBooking({
          ...selectedBooking,
          status: "Cancelled",
          paymentStatus: "Refunded"
        });
      }
    },
    onError: (err) => {
      showToast(err.message || "Failed to cancel booking", "error");
    }
  });

  const handleCancelBooking = (bookingId) => {
    if (window.confirm("Are you sure you want to cancel this booking? Reserved seats will be released.")) {
      cancelMutation.mutate(bookingId);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "Confirmed":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
            <CheckCircle2 className="w-3 h-3" /> Confirmed
          </span>
        );
      case "Pending":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 animate-pulse">
            <Clock className="w-3 h-3" /> Awaiting Admin Call & Approval
          </span>
        );
      case "Cancelled":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800">
            <XCircle className="w-3 h-3" /> Cancelled
          </span>
        );
      case "Completed":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-100 text-blue-800">
            <CheckCircle2 className="w-3 h-3" /> Completed
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-800">
            {status}
          </span>
        );
    }
  };

  const getPaymentBadge = (paymentStatus) => {
    switch (paymentStatus) {
      case "Paid":
        return (
          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
            Paid
          </span>
        );
      case "Refunded":
        return (
          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-purple-100 text-purple-800">
            Refunded
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700">
            {paymentStatus || "Pending"}
          </span>
        );
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 bg-white">
      {/* Top Banner with User Greeting */}
      <div className="bg-[#E89520] rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col sm:flex-row items-center sm:items-start gap-6">
        <img
          src={user?.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80"}
          alt={user?.name}
          className="w-20 h-20 rounded-full object-cover ring-4 ring-white/30 shadow-lg shrink-0"
        />
        <div className="text-center sm:text-left flex-1 space-y-1">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <h1 className="text-2xl font-black tracking-tight text-white">{user?.name}</h1>
            <span className="bg-white/20 text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full">
              {user?.role} Account
            </span>
          </div>
          <p className="text-xs text-amber-100">{user?.email}</p>
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 pt-2 text-xs text-amber-100">
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" /> Total Bookings: {bookings.length}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-white" /> Verified Identity
            </span>
          </div>
        </div>

        <Link
          to="/packages"
          className="bg-white text-slate-900 hover:bg-amber-50 font-bold text-xs px-5 py-3 rounded-full shadow-md transition self-center sm:self-auto shrink-0"
        >
          Book New Trip
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 space-x-6">
        <button
          onClick={() => setActiveTab("bookings")}
          className={`pb-3 text-sm font-bold transition border-b-2 flex items-center gap-2 ${
            activeTab === "bookings"
              ? "border-[#E89520] text-[#E89520]"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Calendar className="w-4 h-4" /> My Bookings ({bookings.length})
        </button>
        <button
          onClick={() => setActiveTab("profile")}
          className={`pb-3 text-sm font-bold transition border-b-2 flex items-center gap-2 ${
            activeTab === "profile"
              ? "border-[#E89520] text-[#E89520]"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <User className="w-4 h-4" /> Traveller Profile
        </button>
      </div>

      {/* Content based on Active Tab */}
      {activeTab === "bookings" && (
        <div className="space-y-6">
          {isLoading ? (
            <TableSkeleton rows={4} />
          ) : bookings.length === 0 ? (
            <div className="bg-slate-50 rounded-3xl p-12 text-center border border-slate-100 space-y-4">
              <div className="w-16 h-16 rounded-full bg-amber-100 text-[#E89520] flex items-center justify-center mx-auto text-2xl">
                🎒
              </div>
              <h3 className="text-lg font-bold text-slate-900">No bookings yet</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                You haven't reserved any travel experiences yet. Explore our packages and start your adventure!
              </p>
              <Link
                to="/packages"
                className="inline-block px-5 py-2.5 bg-[#E89520] text-white text-xs font-bold rounded-full shadow-md hover:bg-[#E89520] transition"
              >
                Browse Holiday Tours
              </Link>
            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200/80 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                    <tr>
                      <th className="px-6 py-4">Package</th>
                      <th className="px-4 py-4">Travel Date</th>
                      <th className="px-4 py-4">Travellers</th>
                      <th className="px-4 py-4">Total Amount</th>
                      <th className="px-4 py-4">Booking Status</th>
                      <th className="px-4 py-4">Payment</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {bookings.map((booking) => (
                      <tr key={booking._id} className="hover:bg-slate-50/60 transition">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={
                                booking.package?.images?.[0] ||
                                "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=300&q=80"
                              }
                              alt={booking.package?.title}
                              className="w-12 h-12 rounded-xl object-cover shrink-0"
                            />
                            <div>
                              <Link
                                to={`/packages/${booking.package?._id}`}
                                className="font-bold text-slate-900 hover:text-[#E89520] transition line-clamp-1"
                              >
                                {booking.package?.title || "Custom Package"}
                              </Link>
                              <span className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                                <MapPin className="w-3 h-3 text-[#E89520]" />
                                {booking.package?.destination}
                              </span>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-4 font-medium text-slate-700">
                          {new Date(booking.travelDate).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric"
                          })}
                        </td>

                        <td className="px-4 py-4 font-semibold text-slate-800">
                          {booking.numberOfPersons} {booking.numberOfPersons === 1 ? "Person" : "Persons"}
                        </td>

                        <td className="px-4 py-4">
                          <span className="font-extrabold text-slate-900 text-sm">
                            ₹{booking.totalAmount.toLocaleString("en-IN")}
                          </span>
                        </td>

                        <td className="px-4 py-4">{getStatusBadge(booking.status)}</td>

                        <td className="px-4 py-4">{getPaymentBadge(booking.paymentStatus)}</td>

                        <td className="px-6 py-4 text-right space-x-2">
                          <button
                            onClick={() => setSelectedBooking(booking)}
                            className="px-3 py-1.5 border border-slate-200 hover:border-amber-300 hover:bg-amber-50 text-amber-700 rounded-lg text-xs font-semibold transition"
                          >
                            Voucher
                          </button>

                          {booking.status !== "Cancelled" && (
                            <button
                              onClick={() => handleCancelBooking(booking._id)}
                              disabled={cancelMutation.isPending}
                              className="px-3 py-1.5 border border-rose-200 hover:bg-rose-50 text-rose-600 rounded-lg text-xs font-semibold transition"
                            >
                              {cancelMutation.isPending ? "Cancelling..." : "Cancel"}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Profile Tab */}
      {activeTab === "profile" && (
        <div className="bg-white rounded-3xl p-8 border border-slate-200/80 shadow-xs max-w-2xl space-y-6">
          <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">
            Traveller Personal Information
          </h2>

          <div className="space-y-4 text-xs">
            <div className="flex justify-between py-2 border-b border-slate-100">
              <span className="text-slate-500 font-medium">Full Name</span>
              <span className="font-bold text-slate-900">{user?.name}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-100">
              <span className="text-slate-500 font-medium">Email Address</span>
              <span className="font-bold text-slate-900">{user?.email}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-100">
              <span className="text-slate-500 font-medium">Contact Phone</span>
              <span className="font-bold text-slate-900">{user?.phone || "+91 98250 12345"}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-100">
              <span className="text-slate-500 font-medium">City & State</span>
              <span className="font-bold text-slate-900">Kalol, Gujarat, India</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-100">
              <span className="text-slate-500 font-medium">Account Role</span>
              <span className="font-bold uppercase text-[#E89520]">{user?.role}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-slate-500 font-medium">Account Status</span>
              <span className="text-emerald-600 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Active & Good Standing
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Booking Voucher Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-6 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-[10px] font-bold text-[#E89520] uppercase tracking-wider">
                  Official Travel Voucher
                </span>
                <h3 className="text-base font-bold text-slate-900">
                  Booking #{selectedBooking._id.slice(-8).toUpperCase()}
                </h3>
              </div>
              <button
                onClick={() => setSelectedBooking(null)}
                className="text-slate-400 hover:text-slate-700 p-1"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="p-3 bg-slate-50 rounded-2xl flex items-center gap-3">
                <img
                  src={selectedBooking.package?.images?.[0]}
                  alt="Package"
                  className="w-14 h-14 rounded-xl object-cover shrink-0"
                />
                <div>
                  <h4 className="font-bold text-slate-900">{selectedBooking.package?.title}</h4>
                  <p className="text-slate-500">{selectedBooking.package?.destination}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-slate-400 block text-[11px]">Departure Date</span>
                  <span className="font-bold text-slate-800">
                    {new Date(selectedBooking.travelDate).toLocaleDateString()}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Travellers</span>
                  <span className="font-bold text-slate-800">
                    {selectedBooking.numberOfPersons} Persons
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Booking Status</span>
                  {getStatusBadge(selectedBooking.status)}
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Payment Status</span>
                  {getPaymentBadge(selectedBooking.paymentStatus)}
                </div>
              </div>

              <div className="border-t border-slate-100 pt-3">
                <h5 className="font-bold text-slate-800 mb-1">Primary Guest Details</h5>
                <p className="text-slate-600">
                  {selectedBooking.contactDetails?.fullName} • {selectedBooking.contactDetails?.email} • {selectedBooking.contactDetails?.phone}
                </p>
                {selectedBooking.contactDetails?.specialRequests && (
                  <p className="text-slate-500 italic mt-1">
                    Note: "{selectedBooking.contactDetails?.specialRequests}"
                  </p>
                )}
              </div>

              <div className="bg-amber-50/60 p-3 rounded-2xl flex justify-between items-center border border-amber-200/80">
                <span className="font-bold text-slate-700">Total Billed</span>
                <span className="text-lg font-black text-[#E89520]">
                  ₹{selectedBooking.totalAmount.toLocaleString("en-IN")}
                </span>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setSelectedBooking(null)}
                className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-full"
              >
                Close Voucher
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};


