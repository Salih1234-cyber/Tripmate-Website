const mongoose = require("mongoose");

const stopSchema = new mongoose.Schema(
  {
    attraction: { type: mongoose.Schema.Types.ObjectId, ref: "Attraction", required: true },
    time: { type: String, default: "" },
    note: { type: String, default: "", maxlength: 300 },
  },
  { _id: false }
);

const daySchema = new mongoose.Schema(
  {
    dayNumber: { type: Number, required: true, min: 1 },
    stops: [stopSchema],
  },
  { _id: false }
);

const tripSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    city: { type: String, trim: true, default: "" },
    isCurated: { type: Boolean, default: false }, // created by an admin, shown on /trips
    isPublic: { type: Boolean, default: false },
    days: [daySchema],
    budget: { type: Number, default: 0, min: 0 }, // estimated, computed from ticket prices
  },
  { timestamps: true }
);

module.exports = mongoose.model("Trip", tripSchema);
