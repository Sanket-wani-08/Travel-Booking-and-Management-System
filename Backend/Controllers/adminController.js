import mongoose from "mongoose";
import User from "../Models/User.js";
import Package from "../Models/Package.js";
import Booking from "../Models/Booking.js";


export const getAdminDashboard = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments({ role: "user" });
    const totalPackages = await Package.countDocuments();
    const activePackages = await Package.countDocuments({ isActive: true });
    const totalBookings = await Booking.countDocuments();
    const pendingBookings = await Booking.countDocuments({ status: "Pending" });
    const confirmedBookings = await Booking.countDocuments({ status: "Confirmed" });
    const cancelledBookings = await Booking.countDocuments({ status: "Cancelled" });

    // Calculate revenue from non-cancelled bookings
    const revenueAggregation = await Booking.aggregate([
      {
        $match: { status: { $ne: "Cancelled" } }
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$totalAmount" }
        }
      }
    ]);

    const revenue = revenueAggregation.length > 0 ? revenueAggregation[0].totalRevenue : 0;

    // Category distribution aggregation
    const categoryStats = await Package.aggregate([
      {
        $group: {
          _id: "$category",
          count: { $sum: 1 },
          avgPrice: { $avg: "$price" }
        }
      },
      { $sort: { count: -1 } }
    ]);

    // Monthly bookings summary (last 6 months)
    const monthlyBookings = await Booking.aggregate([
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" }
          },
          count: { $sum: 1 },
          revenue: { $sum: "$totalAmount" }
        }
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } }
    ]);

    // Recent 5 bookings
    const recentBookings = await Booking.find()
      .populate("user", "name email avatar")
      .populate("package", "title destination price images")
      .sort({ createdAt: -1 })
      .limit(5);

    return res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalPackages,
        activePackages,
        totalBookings,
        pendingBookings,
        confirmedBookings,
        cancelledBookings,
        revenue
      },
      categoryStats,
      monthlyBookings,
      recentBookings
    });
  } catch (error) {
    next(error);
  }
};


export const getAllBookings = async (req, res, next) => {
  try {
    const { search, status, page = 1, limit = 10 } = req.query;

    const query = {};

    if (status && status !== "all") {
      query.status = status;
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, parseInt(limit, 10) || 10);
    const skip = (pageNum - 1) * limitNum;

    // If search term provided, find matching users or packages
    if (search && search.trim() !== "") {
      const searchRegex = new RegExp(search.trim(), "i");
      
      const matchingUsers = await User.find({
        $or: [{ name: searchRegex }, { email: searchRegex }]
      }).select("_id");

      const matchingPackages = await Package.find({
        $or: [{ title: searchRegex }, { destination: searchRegex }]
      }).select("_id");

      query.$or = [
        { user: { $in: matchingUsers.map((u) => u._id) } },
        { package: { $in: matchingPackages.map((p) => p._id) } },
        { "contactDetails.fullName": searchRegex },
        { "contactDetails.email": searchRegex }
      ];
    }

    const total = await Booking.countDocuments(query);
    const bookings = await Booking.find(query)
      .populate("user", "name email phone avatar")
      .populate("package", "title destination category price duration images")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    const totalPages = Math.ceil(total / limitNum) || 1;

    return res.status(200).json({
      success: true,
      count: bookings.length,
      total,
      totalPages,
      currentPage: pageNum,
      bookings
    });
  } catch (error) {
    next(error);
  }
};


export const updateBookingStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, paymentStatus } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID format"
      });
    }

    const validStatuses = ["Pending", "Confirmed", "Cancelled", "Completed"];
    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(", ")}`
      });
    }

    const booking = await Booking.findById(id);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found"
      });
    }

    const previousStatus = booking.status;

    // If cancelling previously active booking, release seats
    if (status === "Cancelled" && previousStatus !== "Cancelled") {
      await Package.findByIdAndUpdate(booking.package, {
        $inc: { availableSeats: booking.numberOfPersons }
      });
      booking.paymentStatus = "Refunded";
    }

    // If un-cancelling a cancelled booking back to Confirmed, re-reserve seats atomically
    if (previousStatus === "Cancelled" && (status === "Confirmed" || status === "Pending")) {
      const updatedPackage = await Package.findOneAndUpdate(
        {
          _id: booking.package,
          availableSeats: { $gte: booking.numberOfPersons }
        },
        {
          $inc: { availableSeats: -booking.numberOfPersons }
        },
        { returnDocument: "after" }
      );

      if (!updatedPackage) {
        return res.status(400).json({
          success: false,
          message: "Cannot reactivate booking: Not enough available seats left on this package"
        });
      }
      booking.paymentStatus = "Paid";
    }

    // If approving a Pending booking to Confirmed
    if (status === "Confirmed" && previousStatus === "Pending") {
      booking.paymentStatus = paymentStatus || "Paid";
    }

    if (status) booking.status = status;
    if (paymentStatus) booking.paymentStatus = paymentStatus;

    await booking.save();
    await booking.populate("user", "name email");
    await booking.populate("package", "title destination price");

    return res.status(200).json({
      success: true,
      message: `Booking status updated to ${booking.status}`,
      booking
    });
  } catch (error) {
    next(error);
  }
};

