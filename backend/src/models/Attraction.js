const mongoose = require("mongoose");

const CATEGORIES = ["Museums", "History", "Nature", "Food"];

const attractionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    city: { type: String, required: true, trim: true },
    country: { type: String, trim: true, default: "Türkiye" },
    category: { type: String, required: true, enum: CATEGORIES },
    description: { type: String, trim: true, default: "" },
    images: [{ type: String }],
    location: {
      lat: { type: Number, required: true, min: -90, max: 90 },
      lng: { type: Number, required: true, min: -180, max: 180 },
    },
    openingHours: { type: String, default: "" },
    ticketPrice: { type: Number, default: 0, min: 0 },
    avgRating: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

attractionSchema.index({ name: "text", city: "text", description: "text" });
attractionSchema.index({ city: 1, category: 1 });

module.exports = mongoose.model("Attraction", attractionSchema);
module.exports.CATEGORIES = CATEGORIES;
