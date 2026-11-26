import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Plane, AlertCircle } from "lucide-react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useAuth } from "../context/AuthContext";

// Yup Validation Schema
const loginSchema = yup.object().shape({
  email: yup
    .string()
    .email("Please enter a valid email address")
    .required("Email is required"),
  password: yup
    .string()
    .min(6, "Password must be at least 6 characters")
    .required("Password is required")
});

export const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState("");

  const from = location.state?.from?.pathname || "/dashboard";

  // React Hook Form
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting }
  } = useForm({
    resolver: yupResolver(loginSchema),
    defaultValues: {
      email: "",
      password: ""
    }
  });

  const onSubmit = async (data) => {
    setServerError("");
    const res = await login(data.email, data.password);

    if (res.success) {
      if (res.user.role === "admin") {
        navigate("/admin");
      } else {
        navigate(from);
      }
    } else {
      setServerError(res.message);
    }
  };

  // 1-Click Demo Fill Helpers
  const fillUserDemo = () => {
    setValue("email", "rohit@example.com", { shouldValidate: true });
    setValue("password", "Rohit@123", { shouldValidate: true });
    setServerError("");
  };

  const fillAdminDemo = () => {
    setValue("email", "admin@travelworld.com", { shouldValidate: true });
    setValue("password", "Admin@123", { shouldValidate: true });
    setServerError("");
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12 bg-white">
      <div className="max-w-4xl w-full bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden grid grid-cols-1 md:grid-cols-2">
        {/* Left Side: Photo of traveller girl on summit looking at mountains */}
        <div className="relative hidden md:block min-h-[500px]">
          <img
            src="https://images.unsplash.com/photo-1501555088652-021faa106b9b?auto=format&fit=crop&w=1000&q=80"
            alt="Traveller looking at mountains"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent"></div>
        </div>

        {/* Right Side: Login Card */}
        <div className="p-8 sm:p-12 flex flex-col justify-between relative bg-white">
          <div>
            {/* Header with Plane */}
            <div className="relative text-center mb-6">
              <div className="flex items-center justify-center gap-1.5 text-[#E89520] mb-1">
                <span className="text-3xl font-extrabold tracking-tight font-serif text-[#E89520]">
                  Welcome
                </span>
                <Plane className="w-5 h-5 rotate-45 ml-1 animate-bounce" />
              </div>
              <p className="text-xs text-slate-400 font-medium">Login with Email</p>
            </div>

            {/* Quick Demo Fill Buttons */}
            <div className="mb-4 bg-amber-50/70 p-2.5 rounded-2xl border border-amber-200/80 flex items-center justify-between gap-2">
              <span className="text-[10px] font-bold text-amber-900 uppercase">⚡ Demo:</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={fillUserDemo}
                  className="px-2.5 py-1 bg-white hover:bg-amber-100 text-[#E89520] hover:text-[#E89520] border border-amber-200 text-[11px] font-bold rounded-lg transition"
                >
                  Fill User
                </button>
                <button
                  type="button"
                  onClick={fillAdminDemo}
                  className="px-2.5 py-1 bg-[#E89520] hover:bg-[#E89520] text-white text-[11px] font-bold rounded-lg transition"
                >
                  Fill Admin
                </button>
              </div>
            </div>

            {serverError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{serverError}</span>
              </div>
            )}

            {/* Login Form managed by React Hook Form & Yup */}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <input
                  type="email"
                  {...register("email")}
                  placeholder="Enter Email or Username"
                  className={`w-full px-4 py-3 bg-white border ${
                    errors.email ? "border-rose-400" : "border-slate-200"
                  } rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#E89520] placeholder-slate-400 font-medium shadow-2xs`}
                />
                {errors.email && (
                  <p className="text-[11px] text-rose-600 mt-1 font-medium">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div>
                <input
                  type="password"
                  {...register("password")}
                  placeholder="Enter Password"
                  className={`w-full px-4 py-3 bg-white border ${
                    errors.password ? "border-rose-400" : "border-slate-200"
                  } rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#E89520] placeholder-slate-400 font-medium shadow-2xs`}
                />
                {errors.password && (
                  <p className="text-[11px] text-rose-600 mt-1 font-medium">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <div className="text-right">
                <span className="text-[11px] text-slate-400 hover:text-[#E89520] cursor-pointer">
                  Forgot your password?
                </span>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 bg-[#E89520] hover:bg-[#E89520] disabled:bg-slate-300 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-md shadow-amber-500/30 transition duration-200 flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                ) : (
                  "LOGIN"
                )}
              </button>
            </form>

            {/* OR Divider */}
            <div className="relative flex py-4 items-center">
              <div className="flex-grow border-t border-slate-200"></div>
              <span className="flex-shrink mx-4 text-[10px] font-bold text-slate-400 uppercase">
                OR
              </span>
              <div className="flex-grow border-t border-slate-200"></div>
            </div>

            {/* Social Login Buttons */}
            <div className="flex justify-center gap-3">
              <button
                type="button"
                className="w-9 h-9 rounded-full border border-slate-200 flex items-center justify-center text-xs font-bold text-slate-600 hover:bg-slate-50 transition"
              >
                G
              </button>
              <button
                type="button"
                className="w-9 h-9 rounded-full border border-slate-200 flex items-center justify-center text-xs font-bold text-slate-600 hover:bg-slate-50 transition"
              >
                f
              </button>
              <button
                type="button"
                className="w-9 h-9 rounded-full border border-slate-200 flex items-center justify-center text-xs font-bold text-slate-600 hover:bg-slate-50 transition"
              >
                
              </button>
            </div>

            <p className="text-center text-xs text-slate-500 mt-4">
              Don't have account?{" "}
              <Link to="/register" className="font-bold text-[#E89520] hover:text-[#E89520]">
                Register Here
              </Link>
            </p>
          </div>

          {/* Landmarks Silhouette Illustration */}
          <div className="mt-8 flex justify-between items-end opacity-25 px-4 pointer-events-none select-none text-[#E89520]">
            <svg className="w-16 h-12" viewBox="0 0 100 80" fill="currentColor">
              <path d="M50 0 C45 20 40 30 35 40 L35 80 L65 80 L65 40 C60 30 55 20 50 0 Z" />
              <rect x="25" y="40" width="10" height="40" />
              <rect x="65" y="40" width="10" height="40" />
            </svg>
            <svg className="w-14 h-12" viewBox="0 0 80 80" fill="currentColor">
              <path d="M25 80 L45 10 L60 13 L40 80 Z" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};


