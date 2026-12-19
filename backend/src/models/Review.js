const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    attraction: { type: mongoose.Schema.Types.ObjectId, ref: "Attraction", required: true, index: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, trim: true, maxlength: 1000, default: "" },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

// One review per user per attraction
reviewSchema.index({ user: 1, attraction: 1 }, { unique: true });

// Recalculate avgRating / reviewCount on the attraction
reviewSchema.statics.recalculate = async function (attractionId) {
  const Attraction = mongoose.model("Attraction");
  const [stats] = await this.aggregate([
    { $match: { attraction: new mongoose.Types.ObjectId(String(attractionId)) } },
    { $group: { _id: "$attraction", avg: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);
  await Attraction.findByIdAndUpdate(attractionId, {
    avgRating: stats ? Math.round(stats.avg * 10) / 10 : 0,
    reviewCount: stats ? stats.count : 0,
  });
};

module.exports = mongoose.model("Review", reviewSchema);
