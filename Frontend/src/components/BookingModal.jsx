import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { X, Calendar, Users, ShieldCheck, AlertCircle, CreditCard } from "lucide-react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../context/AuthContext";
import API from "../services/api";

// Yup Validation Schema for Booking
const bookingSchema = yup.object().shape({
  numberOfPersons: yup
    .number()
    .typeError("Please select number of persons")
    .min(1, "Minimum 1 person required")
    .required("Number of persons is required"),
  travelDate: yup.string().required("Travel date is required"),
  fullName: yup.string().trim().required("Full name is required"),
  email: yup.string().email("Valid email is required").required("Email is required"),
  phone: yup.string().trim().required("Phone number is required"),
  specialRequests: yup.string().optional()
});

export const BookingModal = ({ pkg, isOpen, onClose, onBookingSuccess }) => {
  const { user, isAdmin, showToast } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [serverError, setServerError] = useState("");

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const defaultDateStr = tomorrow.toISOString().split("T")[0];

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(bookingSchema),
    defaultValues: {
      numberOfPersons: 1,
      travelDate: defaultDateStr,
      fullName: user?.name || "",
      email: user?.email || "",
      phone: user?.phone || "+91 98250 12345",
      specialRequests: ""
    }
  });

  const numberOfPersons = Number(watch("numberOfPersons") || 1);

  // TanStack Query Mutation for atomic booking
  const bookingMutation = useMutation({
    mutationFn: async (formData) => {
      const { data } = await API.post("/bookings", {
        packageId: pkg._id,
        numberOfPersons: Number(formData.numberOfPersons),
        travelDate: formData.travelDate,
        contactDetails: {
          fullName: formData.fullName,
          email: formData.email,
          phone: formData.phone,
          specialRequests: formData.specialRequests
        }
      });
      return data;
    },
    onSuccess: (data) => {
      // Invalidate relevant TanStack Query caches
      queryClient.invalidateQueries({ queryKey: ["packages"] });
      queryClient.invalidateQueries({ queryKey: ["package", pkg._id] });
      queryClient.invalidateQueries({ queryKey: ["myBookings"] });
      queryClient.invalidateQueries({ queryKey: ["adminDashboard"] });

      showToast(
        `Booking confirmed! ${numberOfPersons} seat(s) reserved for ${pkg.title}`,
        "success"
      );

      if (onBookingSuccess) {
        onBookingSuccess(data.booking);
      }
      onClose();
      navigate("/dashboard");
    },
    onError: (err) => {
      setServerError(err.message || "Failed to confirm reservation.");
    }
  });

  if (!isOpen || !pkg) return null;

  if (isAdmin) {
    return (
      <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-6 max-w-md w-full text-center space-y-4 shadow-xl">
          <div className="w-12 h-12 rounded-full bg-amber-100 text-[#E89520] flex items-center justify-center mx-auto">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-900">Admin Account View</h3>
          <p className="text-xs text-slate-500">
            Administrators manage holiday tours and customer requests from the Admin Dashboard and cannot place personal reservations.
          </p>
          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-[#E89520] hover:bg-[#E89520] text-white rounded-full font-bold text-xs transition"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const totalAmount = (pkg.price || 0) * numberOfPersons;
  const maxAllowed = Math.min(pkg.availableSeats, 10);

  const onSubmit = (formData) => {
    setServerError("");
    if (!user) {
      showToast("Please log in to complete your reservation", "info");
      navigate("/login");
      return;
    }

    if (numberOfPersons > pkg.availableSeats) {
      setServerError(`Requested seats (${numberOfPersons}) exceed available seats (${pkg.availableSeats}).`);
      return;
    }

    bookingMutation.mutate(formData);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative bg-white rounded-3xl max-w-xl w-full shadow-2xl border border-slate-100 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="relative bg-[#E89520] p-6 text-white">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 text-white/80 hover:text-white p-1 rounded-full hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
          <span className="text-xs font-bold uppercase tracking-wider text-amber-100">
            Instant Confirmation
          </span>
          <h2 className="text-xl font-black text-white mt-1 pr-8 leading-tight">
            Reserve Your Journey
          </h2>
          <p className="text-xs text-amber-100 mt-1 line-clamp-1">
            {pkg.title} • {pkg.destination}
          </p>
        </div>

        {/* Form Body managed by React Hook Form & Yup */}
        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
          {serverError && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

          {/* Seat & Date Selectors */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-[#E89520]" /> Number of Persons
                </span>
                <span className="text-[11px] font-normal text-emerald-600">
                  {pkg.availableSeats} available
                </span>
              </label>
              <select
                {...register("numberOfPersons")}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#E89520] font-medium"
              >
                {Array.from({ length: maxAllowed }, (_, i) => i + 1).map((num) => (
                  <option key={num} value={num}>
                    {num} {num === 1 ? "Person" : "Persons"}
                  </option>
                ))}
              </select>
              {errors.numberOfPersons && (
                <p className="text-[10px] text-rose-600 mt-1">{errors.numberOfPersons.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#E89520]" /> Travel Date
              </label>
              <input
                type="date"
                min={defaultDateStr}
                {...register("travelDate")}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#E89520] font-medium"
              />
              {errors.travelDate && (
                <p className="text-[10px] text-rose-600 mt-1">{errors.travelDate.message}</p>
              )}
            </div>
          </div>

          {/* Primary Traveller Information */}
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Primary Traveller Information
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  {...register("fullName")}
                  placeholder="e.g. John Doe"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#E89520]"
                />
                {errors.fullName && (
                  <p className="text-[10px] text-rose-600 mt-0.5">{errors.fullName.message}</p>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  Phone Number
                </label>
                <input
                  type="text"
                  {...register("phone")}
                  placeholder="e.g. +91 98250 12345"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#E89520]"
                />
                {errors.phone && (
                  <p className="text-[10px] text-rose-600 mt-0.5">{errors.phone.message}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                Email Address
              </label>
              <input
                type="email"
                {...register("email")}
                placeholder="e.g. john@example.com"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#E89520]"
              />
              {errors.email && (
                <p className="text-[10px] text-rose-600 mt-0.5">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                Special Requests (Optional)
              </label>
              <input
                type="text"
                {...register("specialRequests")}
                placeholder="Airport transfer time, dietary request..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#E89520]"
              />
            </div>
          </div>

          {/* Pricing Calculation Summary Box */}
          <div className="bg-amber-50/50 border border-amber-200/60 rounded-2xl p-4 space-y-2">
            <div className="flex justify-between text-xs text-slate-600">
              <span>
                ₹{pkg.price.toLocaleString("en-IN")} × {numberOfPersons}{" "}
                {numberOfPersons === 1 ? "Person" : "Persons"}
              </span>
              <span>₹{(pkg.price * numberOfPersons).toLocaleString("en-IN")}</span>
            </div>
            <div className="flex justify-between text-xs text-slate-600">
              <span>Taxes & Tourism Fees</span>
              <span className="text-emerald-600 font-medium">Included (₹0)</span>
            </div>
            <div className="pt-2 border-t border-amber-200/80 flex justify-between items-baseline">
              <span className="text-sm font-bold text-slate-900">Total Amount</span>
              <div className="text-right">
                <span className="text-xl font-black text-[#E89520]">
                  ₹{totalAmount.toLocaleString("en-IN")}
                </span>
                <span className="block text-[10px] text-slate-400">All-inclusive pricing</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-slate-500">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Real-time seat reservation with atomic concurrency guarantee.</span>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={bookingMutation.isPending}
              className="px-5 py-2.5 text-xs font-semibold text-slate-600 hover:text-slate-900 rounded-full transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={bookingMutation.isPending || pkg.availableSeats === 0}
              className="px-6 py-2.5 text-xs font-bold text-white bg-[#E89520] hover:bg-[#E89520] disabled:bg-slate-300 rounded-full shadow-md shadow-amber-500/20 transition flex items-center gap-2"
            >
              {bookingMutation.isPending ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  Confirming...
                </>
              ) : (
                <>
                  <CreditCard className="w-4 h-4" />
                  Confirm & Pay ₹{totalAmount.toLocaleString("en-IN")}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};


