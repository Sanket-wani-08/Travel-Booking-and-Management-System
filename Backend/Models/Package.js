import mongoose from "mongoose";

const packageSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Package title is required"],
      trim: true,
      maxlength: [120, "Title cannot exceed 120 characters"]
    },
    destination: {
      type: String,
      required: [true, "Destination is required"],
      trim: true
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: {
        values: [
          "Adventure",
          "Honeymoon",
          "Beach",
          "Mountain",
          "Heritage",
          "Wildlife",
          "City Tour",
          "Luxury"
        ],
        message: "{VALUE} is not a supported travel category"
      }
    },
    price: {
      type: Number,
      required: [true, "Price per person is required"],
      min: [0, "Price must be a positive number"]
    },
    duration: {
      type: Number,
      required: [true, "Duration (in days) is required"],
      min: [1, "Duration must be at least 1 day"]
    },
    availableSeats: {
      type: Number,
      required: [true, "Available seats count is required"],
      min: [0, "Available seats cannot be negative"]
    },
    maxSeats: {
      type: Number,
      required: [true, "Maximum capacity is required"],
      min: [1, "Maximum capacity must be at least 1"]
    },
    description: {
      type: String,
      required: [true, "Package description is required"]
    },
    images: {
      type: [String],
      default: [
        "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80"
      ]
    },
    highlights: {
      type: [String],
      default: []
    },
    inclusions: {
      type: [String],
      default: ["Breakfast & Dinner", "Hotel Accommodation", "Guided Sightseeing", "Airport Transfers"]
    },
    exclusions: {
      type: [String],
      default: ["Flight tickets", "Personal expenses", "Travel insurance", "Entry visa fees"]
    },
    itinerary: [
      {
        day: { type: Number, required: true },
        title: { type: String, required: true },
        description: { type: String, required: true }
      }
    ],
    rating: {
      type: Number,
      default: 4.8,
      min: 1,
      max: 5
    },
    numReviews: {
      type: Number,
      default: 24
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

// Text index for fast multi-field search
packageSchema.index({ title: "text", destination: "text", description: "text" });

const Package = mongoose.model("Package", packageSchema);
export default Package;

