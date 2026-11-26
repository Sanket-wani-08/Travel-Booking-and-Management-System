import mongoose from "mongoose";
import Package from "../Models/Package.js";


export const getPackages = async (req, res, next) => {
  try {
    const {
      search,
      category,
      minPrice,
      maxPrice,
      duration,
      availability,
      sort,
      page = 1,
      limit = 6,
      includeInactive
    } = req.query;

    const query = {};

    // For normal users, only return active packages unless requested by admin
    if (includeInactive !== "true") {
      query.isActive = true;
    }

    // 1. Text Search across Title, Destination, and Description
    if (search && search.trim() !== "") {
      const searchRegex = new RegExp(search.trim(), "i");
      query.$or = [
        { title: searchRegex },
        { destination: searchRegex },
        { description: searchRegex }
      ];
    }

    // 2. Category Filter
    if (category && category !== "all" && category.trim() !== "") {
      query.category = { $regex: new RegExp(`^${category.trim()}$`, "i") };
    }

    // 3. Price Filter ($gte and $lte)
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice && !isNaN(minPrice)) {
        query.price.$gte = Number(minPrice);
      }
      if (maxPrice && !isNaN(maxPrice)) {
        query.price.$lte = Number(maxPrice);
      }
    }

    // 4. Duration Filter (days)
    if (duration && !isNaN(duration)) {
      query.duration = { $lte: Number(duration) };
    }

    // 5. Availability Filter (available seats > 0)
    if (availability === "true" || availability === "available") {
      query.availableSeats = { $gt: 0 };
    }

    // 6. Sorting
    let sortQuery = { createdAt: -1 }; // Default: Newest first
    if (sort) {
      switch (sort) {
        case "price-asc":
          sortQuery = { price: 1 };
          break;
        case "price-desc":
          sortQuery = { price: -1 };
          break;
        case "duration-asc":
          sortQuery = { duration: 1 };
          break;
        case "duration-desc":
          sortQuery = { duration: -1 };
          break;
        case "rating-desc":
          sortQuery = { rating: -1 };
          break;
        case "oldest":
          sortQuery = { createdAt: 1 };
          break;
        default:
          sortQuery = { createdAt: -1 };
      }
    }

    // 7. Pagination
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, parseInt(limit, 10) || 6);
    const skip = (pageNum - 1) * limitNum;

    const total = await Package.countDocuments(query);
    const packages = await Package.find(query)
      .sort(sortQuery)
      .skip(skip)
      .limit(limitNum);

    const totalPages = Math.ceil(total / limitNum) || 1;

    return res.status(200).json({
      success: true,
      count: packages.length,
      total,
      totalPages,
      currentPage: pageNum,
      packages
    });
  } catch (error) {
    next(error);
  }
};


export const getPackageById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid package ID format"
      });
    }

    const pkg = await Package.findById(id);

    if (!pkg) {
      return res.status(404).json({
        success: false,
        message: "Package not found"
      });
    }

    return res.status(200).json({
      success: true,
      package: pkg
    });
  } catch (error) {
    next(error);
  }
};


export const createPackage = async (req, res, next) => {
  try {
    const {
      title,
      destination,
      category,
      price,
      duration,
      availableSeats,
      maxSeats,
      description,
      images,
      highlights,
      inclusions,
      exclusions,
      itinerary,
      rating
    } = req.body;

    if (!title || !destination || !category || price === undefined || !duration || availableSeats === undefined || !description) {
      return res.status(400).json({
        success: false,
        message: "Please fill in all mandatory fields: title, destination, category, price, duration, available seats, and description"
      });
    }

    const calculatedMaxSeats = maxSeats || availableSeats;

    const newPackage = await Package.create({
      title,
      destination,
      category,
      price: Number(price),
      duration: Number(duration),
      availableSeats: Number(availableSeats),
      maxSeats: Number(calculatedMaxSeats),
      description,
      images: images && images.length > 0 ? images : undefined,
      highlights: highlights || [],
      inclusions: inclusions || undefined,
      exclusions: exclusions || undefined,
      itinerary: itinerary || [],
      rating: rating ? Number(rating) : 4.8,
      isActive: true
    });

    return res.status(201).json({
      success: true,
      message: "Package created successfully",
      package: newPackage
    });
  } catch (error) {
    next(error);
  }
};


export const updatePackage = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid package ID format"
      });
    }

    let pkg = await Package.findById(id);
    if (!pkg) {
      return res.status(404).json({
        success: false,
        message: "Package not found"
      });
    }

    pkg = await Package.findByIdAndUpdate(id, req.body, {
      returnDocument: "after",
      runValidators: true
    });

    return res.status(200).json({
      success: true,
      message: "Package updated successfully",
      package: pkg
    });
  } catch (error) {
    next(error);
  }
};

export const deletePackage = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid package ID format"
      });
    }

    const pkg = await Package.findById(id);
    if (!pkg) {
      return res.status(404).json({
        success: false,
        message: "Package not found"
      });
    }

    await Package.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Package deleted successfully"
    });
  } catch (error) {
    next(error);
  }
};


export const togglePackageStatus = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid package ID format"
      });
    }

    const pkg = await Package.findById(id);
    if (!pkg) {
      return res.status(404).json({
        success: false,
        message: "Package not found"
      });
    }

    pkg.isActive = !pkg.isActive;
    await pkg.save();

    return res.status(200).json({
      success: true,
      message: `Package has been ${pkg.isActive ? "activated" : "deactivated"}`,
      package: pkg
    });
  } catch (error) {
    next(error);
  }
};

