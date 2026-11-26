import React, { useState } from "react";
import {
  Users,
  Package,
  CalendarCheck,
  Clock,
  Search,
  Plus,
  Edit2,
  Trash2,
  TrendingUp,
  Power,
  Phone,
  PhoneCall,
  CheckCircle2,
  XCircle
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";

export const AdminDashboardPage = () => {
  const { showToast } = useAuth();
  const queryClient = useQueryClient();

  const [activeTab, setActiveTab] = useState("packages");

  // Packages Management Modal State
  const [packageModalOpen, setPackageModalOpen] = useState(false);
  const [editingPackage, setEditingPackage] = useState(null);
  const [packageFormData, setPackageFormData] = useState({
    title: "",
    destination: "",
    category: "Beach",
    price: "",
    duration: "",
    availableSeats: "",
    maxSeats: "",
    description: "",
    images: "",
    highlights: ""
  });

  // Bookings Management Filters
  const [bookingSearch, setBookingSearch] = useState("");
  const [bookingStatusFilter, setBookingStatusFilter] = useState("all");

  // 1. TanStack Query for Dashboard Overview Stats
  const { data: dashboardData, isLoading: statsLoading } = useQuery({
    queryKey: ["adminDashboard"],
    queryFn: async () => {
      const res = await API.get("/admin/dashboard");
      return res.data;
    }
  });

  const stats = dashboardData?.stats;
  const categoryStats = dashboardData?.categoryStats || [];

  // 2. TanStack Query for Admin Packages
  const { data: packagesData } = useQuery({
    queryKey: ["adminPackages"],
    queryFn: async () => {
      const res = await API.get("/packages?includeInactive=true&limit=100");
      return res.data;
    }
  });

  const packagesList = packagesData?.packages || [];

  // 3. TanStack Query for Admin Bookings
  const { data: bookingsData } = useQuery({
    queryKey: ["adminBookings", bookingSearch, bookingStatusFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (bookingSearch.trim()) params.append("search", bookingSearch.trim());
      if (bookingStatusFilter !== "all") params.append("status", bookingStatusFilter);
      params.append("limit", 50);

      const res = await API.get(`/admin/bookings?${params.toString()}`);
      return res.data;
    }
  });

  const bookingsList = bookingsData?.bookings || [];

  // 4. Mutations
  const toggleStatusMutation = useMutation({
    mutationFn: async (pkgId) => {
      const res = await API.patch(`/packages/${pkgId}/status`);
      return res.data;
    },
    onSuccess: (data) => {
      showToast(data.message, "success");
      queryClient.invalidateQueries({ queryKey: ["adminPackages"] });
      queryClient.invalidateQueries({ queryKey: ["packages"] });
      queryClient.invalidateQueries({ queryKey: ["adminDashboard"] });
    },
    onError: (err) => showToast(err.message, "error")
  });

  const deletePackageMutation = useMutation({
    mutationFn: async (pkgId) => {
      const res = await API.delete(`/packages/${pkgId}`);
      return res.data;
    },
    onSuccess: () => {
      showToast("Package deleted successfully", "success");
      queryClient.invalidateQueries({ queryKey: ["adminPackages"] });
      queryClient.invalidateQueries({ queryKey: ["packages"] });
      queryClient.invalidateQueries({ queryKey: ["adminDashboard"] });
    },
    onError: (err) => showToast(err.message, "error")
  });

  const savePackageMutation = useMutation({
    mutationFn: async (payload) => {
      if (editingPackage) {
        const res = await API.put(`/packages/${editingPackage._id}`, payload);
        return res.data;
      } else {
        const res = await API.post("/packages", payload);
        return res.data;
      }
    },
    onSuccess: (data) => {
      showToast(
        editingPackage ? "Package updated successfully!" : "New package created successfully!",
        "success"
      );
      queryClient.invalidateQueries({ queryKey: ["adminPackages"] });
      queryClient.invalidateQueries({ queryKey: ["packages"] });
      queryClient.invalidateQueries({ queryKey: ["adminDashboard"] });
      setPackageModalOpen(false);
      setEditingPackage(null);
    },
    onError: (err) => showToast(err.message, "error")
  });

  const updateBookingStatusMutation = useMutation({
    mutationFn: async ({ bookingId, newStatus }) => {
      const res = await API.patch(`/admin/bookings/${bookingId}/status`, {
        status: newStatus
      });
      return res.data;
    },
    onSuccess: (data, variables) => {
      showToast(`Booking updated to ${variables.newStatus}`, "success");
      queryClient.invalidateQueries({ queryKey: ["adminBookings"] });
      queryClient.invalidateQueries({ queryKey: ["adminDashboard"] });
      queryClient.invalidateQueries({ queryKey: ["adminPackages"] });
      queryClient.invalidateQueries({ queryKey: ["packages"] });
    },
    onError: (err) => showToast(err.message, "error")
  });

  const handleSavePackage = (e) => {
    e.preventDefault();
    const payload = {
      ...packageFormData,
      price: Number(packageFormData.price),
      duration: Number(packageFormData.duration),
      availableSeats: Number(packageFormData.availableSeats),
      maxSeats: Number(packageFormData.maxSeats || packageFormData.availableSeats),
      images: packageFormData.images
        ? packageFormData.images.split(",").map((s) => s.trim())
        : undefined,
      highlights: packageFormData.highlights
        ? packageFormData.highlights.split(",").map((s) => s.trim())
        : undefined
    };

    savePackageMutation.mutate(payload);
  };

  const openAddPackageModal = () => {
    setEditingPackage(null);
    setPackageFormData({
      title: "",
      destination: "",
      category: "Beach",
      price: "",
      duration: "",
      availableSeats: "",
      maxSeats: "",
      description: "",
      images: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
      highlights: "Airport transfers, 4-Star stay, Guided sightseeing"
    });
    setPackageModalOpen(true);
  };

  const openEditPackageModal = (pkg) => {
    setEditingPackage(pkg);
    setPackageFormData({
      title: pkg.title,
      destination: pkg.destination,
      category: pkg.category,
      price: pkg.price,
      duration: pkg.duration,
      availableSeats: pkg.availableSeats,
      maxSeats: pkg.maxSeats || pkg.availableSeats,
      description: pkg.description,
      images: pkg.images?.join(", ") || "",
      highlights: pkg.highlights?.join(", ") || ""
    });
    setPackageModalOpen(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 bg-white">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#E89520]">
            Control Center • Kalol, Gujarat, India
          </span>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">
            Krishna Holidays Admin Dashboard
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time analytics, inventory seat controls, and customer booking operations.
          </p>
        </div>

        <button
          onClick={openAddPackageModal}
          className="bg-[#E89520] hover:bg-[#E89520] text-white font-bold text-xs px-5 py-3 rounded-full shadow-md shadow-amber-500/20 transition flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Add New Tour Package
        </button>
      </div>

      {/* KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Total Users</span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-slate-900">
            {stats?.totalUsers || 0}
          </p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Total Packages</span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-[#E89520] flex items-center justify-center">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-slate-900">
            {stats?.totalPackages || 0}
          </p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Total Bookings</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CalendarCheck className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-slate-900">
            {stats?.totalBookings || 0}
          </p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Pending Bookings</span>
            <div className="w-9 h-9 rounded-xl bg-amber-100 text-[#E89520] flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-slate-900">
            {stats?.pendingBookings || 0}
          </p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Total Revenue</span>
            <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-[#E89520]">
            ₹{(stats?.revenue || 0).toLocaleString("en-IN")}
          </p>
        </div>
      </div>

      {/* Visual Analytics */}
      {categoryStats.length > 0 && (
        <div className="bg-slate-50/80 p-6 rounded-3xl border border-slate-100 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#E89520]" /> Inventory Distribution by Category
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3">
            {categoryStats.map((cat, i) => (
              <div key={i} className="bg-white p-3 rounded-2xl border border-slate-100 shadow-xs">
                <span className="text-[11px] font-bold text-slate-700 block truncate">
                  {cat._id}
                </span>
                <span className="text-lg font-black text-[#E89520] block mt-1">
                  {cat.count} <span className="text-[10px] font-normal text-slate-400">pkgs</span>
                </span>
                <span className="text-[10px] text-slate-500">
                  Avg: ₹{Math.round(cat.avgPrice).toLocaleString("en-IN")}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-slate-200 space-x-6">
        <button
          onClick={() => setActiveTab("packages")}
          className={`pb-3 text-sm font-bold transition border-b-2 flex items-center gap-2 ${
            activeTab === "packages"
              ? "border-[#E89520] text-[#E89520]"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Package className="w-4 h-4" /> Tour Packages Inventory ({packagesList.length})
        </button>
        <button
          onClick={() => setActiveTab("bookings")}
          className={`pb-3 text-sm font-bold transition border-b-2 flex items-center gap-2 ${
            activeTab === "bookings"
              ? "border-[#E89520] text-[#E89520]"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <CalendarCheck className="w-4 h-4" /> Customer Bookings ({bookingsList.length})
        </button>
      </div>

      {/* Tab 1: Packages */}
      {activeTab === "packages" && (
        <div className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200/80 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="px-6 py-4">Package</th>
                  <th className="px-4 py-4">Category</th>
                  <th className="px-4 py-4">Price</th>
                  <th className="px-4 py-4">Duration</th>
                  <th className="px-4 py-4">Seats Left / Max</th>
                  <th className="px-4 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {packagesList.map((pkg) => (
                  <tr key={pkg._id} className="hover:bg-slate-50/60 transition">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={pkg.images?.[0]}
                          alt={pkg.title}
                          className="w-12 h-12 rounded-xl object-cover shrink-0"
                        />
                        <div>
                          <p className="font-bold text-slate-900 line-clamp-1">{pkg.title}</p>
                          <span className="text-[11px] text-slate-500">{pkg.destination}</span>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <span className="bg-slate-100 text-slate-700 font-semibold px-2.5 py-1 rounded-md">
                        {pkg.category}
                      </span>
                    </td>

                    <td className="px-4 py-4 font-bold text-slate-900">
                      ₹{(pkg.price || 0).toLocaleString("en-IN")}
                    </td>

                    <td className="px-4 py-4 font-medium text-slate-700">
                      {pkg.duration} Days
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`font-bold ${
                          pkg.availableSeats === 0
                            ? "text-rose-600"
                            : pkg.availableSeats <= 3
                            ? "text-amber-600"
                            : "text-emerald-600"
                        }`}
                      >
                        {pkg.availableSeats} / {pkg.maxSeats || 20}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <button
                        onClick={() => toggleStatusMutation.mutate(pkg._id)}
                        disabled={toggleStatusMutation.isPending}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold transition ${
                          pkg.isActive
                            ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                            : "bg-slate-200 text-slate-600 hover:bg-slate-300"
                        }`}
                      >
                        <Power className="w-3 h-3" />
                        {pkg.isActive ? "Active" : "Inactive"}
                      </button>
                    </td>

                    <td className="px-6 py-4 text-right space-x-2">
                      <button
                        onClick={() => openEditPackageModal(pkg)}
                        className="p-1.5 text-amber-600 hover:bg-amber-50 rounded-lg transition"
                        title="Edit Package"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => {
                          if (window.confirm("Delete this package?")) {
                            deletePackageMutation.mutate(pkg._id);
                          }
                        }}
                        className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition"
                        title="Delete Package"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Bookings */}
      {activeTab === "bookings" && (
        <div className="space-y-4">
          {/* Admin Calling & Acceptance Workflow Notice */}
          <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
            <div className="w-9 h-9 rounded-full bg-[#E89520] text-white flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
              <PhoneCall className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-amber-950 uppercase tracking-wider">
                Admin Customer Verification & Acceptance Workflow
              </h4>
              <p className="text-xs text-amber-900 mt-0.5 leading-relaxed">
                When travellers submit a booking, their status is <strong>Pending</strong>. Call them using their provided phone number to confirm travel requirements, dates, and instructions. Click <strong>"Accept Booking"</strong> to approve their trip.
              </p>
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search user, email, or package..."
                value={bookingSearch}
                onChange={(e) => setBookingSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#E89520]"
              />
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <select
                value={bookingStatusFilter}
                onChange={(e) => setBookingStatusFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none"
              >
                <option value="all">All Statuses</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Pending">Pending</option>
                <option value="Cancelled">Cancelled</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200/80 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="px-6 py-4">Customer & Phone (Call)</th>
                    <th className="px-4 py-4">Package</th>
                    <th className="px-4 py-4">Travel Date</th>
                    <th className="px-4 py-4">Persons</th>
                    <th className="px-4 py-4">Total Amount</th>
                    <th className="px-4 py-4">Status & Accept</th>
                    <th className="px-4 py-4">Payment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {bookingsList.length === 0 && (
                    <tr>
                      <td colSpan="7" className="px-6 py-12 text-center text-slate-400">
                        <CalendarCheck className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                        <p className="font-semibold text-slate-600">No customer bookings yet</p>
                        <p className="text-xs text-slate-400 mt-0.5">
                          When travellers place booking requests, they will appear here awaiting your call and approval.
                        </p>
                      </td>
                    </tr>
                  )}
                  {bookingsList.map((b) => {
                    const customerPhone = b.contactDetails?.phone || b.user?.phone || "+91 98250 12345";
                    const customerName = b.user?.name || b.contactDetails?.fullName;
                    const customerEmail = b.user?.email || b.contactDetails?.email;

                    return (
                      <tr key={b._id} className="hover:bg-slate-50/60 transition">
                        <td className="px-6 py-4">
                          <div>
                            <p className="font-bold text-slate-900">{customerName}</p>
                            <span className="text-[11px] text-slate-500 block">{customerEmail}</span>
                            
                            {/* Click to Call Customer */}
                            <div className="mt-1.5 flex items-center gap-1.5">
                              <a
                                href={`tel:${customerPhone}`}
                                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200 text-[11px] font-bold transition shadow-2xs"
                                title="Click to Call Customer for Verification"
                              >
                                <Phone className="w-3.5 h-3.5 text-emerald-600" />
                                {customerPhone}
                              </a>
                            </div>

                            {b.contactDetails?.specialRequests && (
                              <p className="text-[10px] text-slate-400 italic mt-1 line-clamp-1">
                                Note: "{b.contactDetails.specialRequests}"
                              </p>
                            )}
                          </div>
                        </td>

                        <td className="px-4 py-4">
                          <span className="font-semibold text-slate-800 line-clamp-1">
                            {b.package?.title}
                          </span>
                          <span className="text-[10px] text-slate-400 block">{b.package?.destination}</span>
                        </td>

                        <td className="px-4 py-4 text-slate-600 font-medium">
                          {b.travelDate ? new Date(b.travelDate).toLocaleDateString() : "N/A"}
                        </td>

                        <td className="px-4 py-4 font-bold text-slate-800">
                          {b.numberOfPersons} {b.numberOfPersons === 1 ? "Person" : "Persons"}
                        </td>

                        <td className="px-4 py-4 font-extrabold text-slate-900">
                          ₹{(b.totalAmount || 0).toLocaleString("en-IN")}
                        </td>

                        <td className="px-4 py-4 space-y-2">
                          {/* Accept / Decline Quick Workflow for Pending requests */}
                          {b.status === "Pending" ? (
                            <div className="space-y-1.5">
                              <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 animate-pulse">
                                Awaiting Call & Acceptance
                              </span>
                              <div className="flex items-center gap-1.5">
                                <button
                                  onClick={() =>
                                    updateBookingStatusMutation.mutate({
                                      bookingId: b._id,
                                      newStatus: "Confirmed"
                                    })
                                  }
                                  disabled={updateBookingStatusMutation.isPending}
                                  className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-bold flex items-center gap-1 shadow-xs transition"
                                  title="Accept and approve booking"
                                >
                                  <CheckCircle2 className="w-3 h-3" />
                                  Accept Booking
                                </button>
                                <button
                                  onClick={() =>
                                    updateBookingStatusMutation.mutate({
                                      bookingId: b._id,
                                      newStatus: "Cancelled"
                                    })
                                  }
                                  disabled={updateBookingStatusMutation.isPending}
                                  className="px-2 py-1 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg text-[10px] font-bold transition"
                                  title="Reject request"
                                >
                                  Decline
                                </button>
                              </div>
                            </div>
                          ) : (
                            <span
                              className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-bold ${
                                b.status === "Confirmed"
                                  ? "bg-emerald-100 text-emerald-800"
                                  : b.status === "Cancelled"
                                  ? "bg-rose-100 text-rose-800"
                                  : "bg-blue-100 text-blue-800"
                              }`}
                            >
                              {b.status}
                            </span>
                          )}

                          {/* Override Selector */}
                          <div className="pt-1">
                            <select
                              value={b.status}
                              onChange={(e) =>
                                updateBookingStatusMutation.mutate({
                                  bookingId: b._id,
                                  newStatus: e.target.value
                                })
                              }
                              className="text-[10px] font-semibold text-slate-600 bg-slate-50 border border-slate-200 rounded px-1.5 py-0.5 focus:outline-none"
                            >
                              <option value="Pending">Pending</option>
                              <option value="Confirmed">Confirmed</option>
                              <option value="Completed">Completed</option>
                              <option value="Cancelled">Cancelled</option>
                            </select>
                          </div>
                        </td>

                        <td className="px-4 py-4">
                          <span className="text-[11px] font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-md">
                            {b.paymentStatus}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Package Modal */}
      {packageModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-slate-100 space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900">
                {editingPackage ? "Edit Tour Package" : "Create New Tour Package"}
              </h3>
              <button
                onClick={() => setPackageModalOpen(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSavePackage} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Package Title</label>
                  <input
                    type="text"
                    required
                    value={packageFormData.title}
                    onChange={(e) => setPackageFormData({ ...packageFormData, title: e.target.value })}
                    placeholder="e.g. Goa Beach Holiday"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#E89520]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Destination</label>
                  <input
                    type="text"
                    required
                    value={packageFormData.destination}
                    onChange={(e) => setPackageFormData({ ...packageFormData, destination: e.target.value })}
                    placeholder="e.g. Goa, India"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#E89520]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    value={packageFormData.category}
                    onChange={(e) => setPackageFormData({ ...packageFormData, category: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#E89520]"
                  >
                    <option value="Beach">Beach</option>
                    <option value="Honeymoon">Honeymoon</option>
                    <option value="Mountain">Mountain</option>
                    <option value="Adventure">Adventure</option>
                    <option value="Luxury">Luxury</option>
                    <option value="Heritage">Heritage</option>
                    <option value="Wildlife">Wildlife</option>
                    <option value="City Tour">City Tour</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Price (₹)</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={packageFormData.price}
                    onChange={(e) => setPackageFormData({ ...packageFormData, price: e.target.value })}
                    placeholder="18000"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#E89520]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Duration (Days)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={packageFormData.duration}
                    onChange={(e) => setPackageFormData({ ...packageFormData, duration: e.target.value })}
                    placeholder="5"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#E89520]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Available Seats</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={packageFormData.availableSeats}
                    onChange={(e) => setPackageFormData({ ...packageFormData, availableSeats: e.target.value })}
                    placeholder="10"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#E89520]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Description</label>
                <textarea
                  rows="3"
                  required
                  value={packageFormData.description}
                  onChange={(e) => setPackageFormData({ ...packageFormData, description: e.target.value })}
                  placeholder="Detailed tour overview and itinerary..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#E89520]"
                ></textarea>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Image URLs (comma separated)</label>
                <input
                  type="text"
                  value={packageFormData.images}
                  onChange={(e) => setPackageFormData({ ...packageFormData, images: e.target.value })}
                  placeholder="https://images.unsplash.com/..., https://..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#E89520]"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Highlights (comma separated)</label>
                <input
                  type="text"
                  value={packageFormData.highlights}
                  onChange={(e) => setPackageFormData({ ...packageFormData, highlights: e.target.value })}
                  placeholder="Private Pool, Breakfast Included, Sunset Cruise"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#E89520]"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setPackageModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded-full font-bold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savePackageMutation.isPending}
                  className="px-6 py-2 bg-[#E89520] hover:bg-[#E89520] text-white font-bold rounded-full shadow-xs"
                >
                  {savePackageMutation.isPending ? "Saving..." : editingPackage ? "Save Changes" : "Create Package"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};


