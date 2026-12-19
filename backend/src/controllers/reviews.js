const Review = require("../models/Review");
const Attraction = require("../models/Attraction");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");
const { requireId, str } = require("../utils/helpers");

function parseRating(v) {
  const rating = Number(v);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw new AppError("Rating must be a whole number from 1 to 5.");
  return rating;
}

// GET /api/reviews?attraction=<id>  -> [review] (user populated with name)
exports.list = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.attraction) filter.attraction = requireId(req.query.attraction, "attraction id");
  const reviews = await Review.find(filter).sort({ createdAt: -1 }).populate("user", "name");
  res.json(reviews);
});

// POST /api/reviews (JWT)  { attraction, rating, comment }
exports.create = asyncHandler(async (req, res) => {
  const attractionId = requireId(req.body.attraction, "attraction id");
  const rating = parseRating(req.body.rating);
  if (!(await Attraction.exists({ _id: attractionId }))) throw new AppError("Attraction not found", 404);

  const review = await Review.create({
    user: req.user._id,
    attraction: attractionId,
    rating,
    comment: str(req.body.comment),
  });
  await Review.recalculate(attractionId);
  await review.populate("user", "name");
  res.status(201).json(review);
});

// PUT /api/reviews/:id (author or admin)
exports.update = asyncHandler(async (req, res) => {
  const review = await Review.findById(requireId(req.params.id));
  if (!review) throw new AppError("Review not found", 404);
  if (String(review.user) !== String(req.user._id) && req.user.role !== "admin") {
    throw new AppError("You can only edit your own reviews.", 403);
  }
  if (req.body.rating !== undefined) review.rating = parseRating(req.body.rating);
  if (req.body.comment !== undefined) review.comment = str(req.body.comment);
  await review.save();
  await Review.recalculate(review.attraction);
  await review.populate("user", "name");
  res.json(review);
});

// DELETE /api/reviews/:id (author or admin)
exports.remove = asyncHandler(async (req, res) => {
  const review = await Review.findById(requireId(req.params.id));
  if (!review) throw new AppError("Review not found", 404);
  if (String(review.user) !== String(req.user._id) && req.user.role !== "admin") {
    throw new AppError("You can only delete your own reviews.", 403);
  }
  await review.deleteOne();
  await Review.recalculate(review.attraction);
  res.json({ message: "Review deleted" });
});
