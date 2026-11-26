import mongoose from "mongoose";
import Booking from "../Models/Booking.js";
import Package from "../Models/Package.js";

export const createBooking = async (req, res, next) => {
  try {
    // 0. Restrict Admin from booking
    if (req.user && req.user.role === "admin") {
      return res.status(403).json({
        success: false,
        message: "Administrators cannot book travel packages. Admin accounts are restricted to the management dashboard."
      });
    }

    const { packageId, numberOfPersons, travelDate, contactDetails } = req.body;

    // 1. Validate packageId
    if (!packageId || !mongoose.Types.ObjectId.isValid(packageId)) {
      return res.status(400).json({
        success: false,
        message: "A valid package ID is required"
      });
    }

    // 2. Validate numberOfPersons
    const persons = parseInt(numberOfPersons, 10);
    if (!persons || isNaN(persons) || persons <= 0) {
      return res.status(400).json({
        success: false,
        message: "Number of persons must be a positive integer greater than 0"
      });
    }

    // 3. Validate Travel Date
    if (!travelDate) {
      return res.status(400).json({
        success: false,
        message: "Travel date is required"
      });
    }
    const parsedDate = new Date(travelDate);
    if (isNaN(parsedDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid travel date format"
      });
    }

    // 4. Verify package exists and is active
    const pkg = await Package.findById(packageId);
    if (!pkg) {
      return res.status(404).json({
        success: false,
        message: "Package does not exist"
      });
    }

    if (!pkg.isActive) {
      return res.status(400).json({
        success: false,
        message: "This travel package is currently inactive and not accepting bookings"
      });
    }

    // 5. ATOMIC RACE-CONDITION-SAFE SEAT RESERVATION
    const updatedPackage = await Package.findOneAndUpdate(
      {
        _id: packageId,
        isActive: true,
        availableSeats: { $gte: persons }
      },
      {
        $inc: { availableSeats: -persons }
      },
      {
        returnDocument: "after"
      }
    );

    // If updatedPackage is null, seats were booked simultaneously or insufficient
    if (!updatedPackage) {
      const freshPkg = await Package.findById(packageId);
      const remaining = freshPkg ? freshPkg.availableSeats : 0;
      return res.status(400).json({
        success: false,
        message: `Booking failed due to insufficient seats. Only ${remaining} seat(s) remaining for this package.`
      });
    }

    // 6. Calculate total amount strictly on Backend
    const totalAmount = updatedPackage.price * persons;

    // 7. Persist Booking
    let booking;
    try {
      booking = await Booking.create({
        user: req.user._id,
        package: packageId,
        numberOfPersons: persons,
        packagePrice: updatedPackage.price,
        totalAmount,
        travelDate: parsedDate,
        contactDetails: {
          fullName: contactDetails?.fullName || req.user.name,
          email: contactDetails?.email || req.user.email,
          phone: contactDetails?.phone || req.user.phone || "Not provided",
          specialRequests: contactDetails?.specialRequests || ""
        },
        status: "Pending",
        paymentStatus: "Pending"
      });

      // Populate package for response
      await booking.populate("package", "title destination category price duration images");
    } catch (err) {
      // Revert seat count if booking insert fails
      await Package.findByIdAndUpdate(packageId, {
        $inc: { availableSeats: persons }
      });
      throw err;
    }

    return res.status(201).json({
      success: true,
      message: "Booking request submitted successfully! An administrator will call you shortly to confirm your booking.",
      booking
    });
  } catch (error) {
    next(error);
  }
};


export const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate("package", "title destination category price duration images availableSeats")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: bookings.length,
      bookings
    });
  } catch (error) {
    next(error);
  }
};


export const getBookingById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID format"
      });
    }

    const booking = await Booking.findById(id)
      .populate("package")
      .populate("user", "name email phone avatar");

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found"
      });
    }

    // Only owner of booking or admin can view details
    if (
      booking.user._id.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Access forbidden: You do not have permission to view this booking"
      });
    }

    return res.status(200).json({
      success: true,
      booking
    });
  } catch (error) {
    next(error);
  }
};


export const cancelBooking = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID format"
      });
    }

    const booking = await Booking.findById(id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found"
      });
    }

    // Only owner of booking or admin can cancel
    if (
      booking.user.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Access forbidden: You cannot cancel another user's booking"
      });
    }

    if (booking.status === "Cancelled") {
      return res.status(400).json({
        success: false,
        message: "This booking is already cancelled"
      });
    }

    // Update booking status
    booking.status = "Cancelled";
    booking.paymentStatus = "Refunded";
    await booking.save();

    // Release seats back to package atomically
    await Package.findByIdAndUpdate(booking.package, {
      $inc: { availableSeats: booking.numberOfPersons }
    });

    await booking.populate("package", "title destination category price duration images");

    return res.status(200).json({
      success: true,
      message: "Booking cancelled successfully and seats have been released",
      booking
    });
  } catch (error) {
    next(error);
  }
};

