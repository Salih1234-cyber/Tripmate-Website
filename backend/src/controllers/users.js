const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Trip = require("../models/Trip");
const Review = require("../models/Review");
const Attraction = require("../models/Attraction");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");
const { requireId, str } = require("../utils/helpers");

// GET /api/users/me
exports.getMe = (req, res) => res.json(req.user.toPublic());

// PUT /api/users/me  { name?, password?, currentPassword? }
exports.updateMe = asyncHandler(async (req, res) => {
  if (req.body.name !== undefined) {
    const name = str(req.body.name);
    if (name.length < 2) throw new AppError("Name must be at least 2 characters.");
    req.user.name = name;
  }
  if (req.body.password !== undefined) {
    const { password, currentPassword } = req.body;
    if (typeof password !== "string" || password.length < 6) throw new AppError("Password must be at least 6 characters.");
    const withHash = await User.findById(req.user._id).select("+passwordHash");
    if (typeof currentPassword !== "string" || !(await bcrypt.compare(currentPassword, withHash.passwordHash))) {
      throw new AppError("Current password is incorrect.", 400);
    }
    req.user.passwordHash = await bcrypt.hash(password, 10);
  }
  await req.user.save();
  res.json(req.user.toPublic());
});

// GET /api/users/me/stats -> { trips, favorites, reviews } (profile page)
exports.myStats = asyncHandler(async (req, res) => {
  const [trips, reviews] = await Promise.all([
    Trip.countDocuments({ owner: req.user._id }),
    Review.countDocuments({ user: req.user._id }),
  ]);
  res.json({ trips, favorites: req.user.favorites.length, reviews });
});

// GET /api/users/favorites -> [attraction]
exports.getFavorites = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate("favorites");
  res.json(user.favorites);
});

// POST /api/users/favorites/:attractionId
exports.addFavorite = asyncHandler(async (req, res) => {
  const id = requireId(req.params.attractionId, "attraction id");
  if (!(await Attraction.exists({ _id: id }))) throw new AppError("Attraction not found", 404);
  await User.updateOne({ _id: req.user._id }, { $addToSet: { favorites: id } });
  res.json((await User.findById(req.user._id).populate("favorites")).favorites);
});

// DELETE /api/users/favorites/:attractionId
exports.removeFavorite = asyncHandler(async (req, res) => {
  const id = requireId(req.params.attractionId, "attraction id");
  await User.updateOne({ _id: req.user._id }, { $pull: { favorites: id } });
  res.json((await User.findById(req.user._id).populate("favorites")).favorites);
});

// ---- admin ----

// GET /api/users (admin)
exports.listUsers = asyncHandler(async (req, res) => {
  res.json(await User.find().sort({ createdAt: -1 }));
});

// DELETE /api/users/:id (admin) - removes the user's trips and reviews too
exports.deleteUser = asyncHandler(async (req, res) => {
  const id = requireId(req.params.id);
  if (id === String(req.user._id)) throw new AppError("You cannot delete your own admin account.");
  const user = await User.findByIdAndDelete(id);
  if (!user) throw new AppError("User not found", 404);
  const reviews = await Review.find({ user: id }, "attraction");
  await Promise.all([Trip.deleteMany({ owner: id }), Review.deleteMany({ user: id })]);
  for (const aId of new Set(reviews.map((r) => String(r.attraction)))) await Review.recalculate(aId);
  res.json({ message: "User deleted" });
});

// GET /api/admin/stats (admin) - numbers for the dashboard cards
exports.stats = asyncHandler(async (req, res) => {
  const [users, attractions, trips, reviews] = await Promise.all([
    User.countDocuments(),
    Attraction.countDocuments(),
    Trip.countDocuments(),
    Review.countDocuments(),
  ]);
  res.json({ users, attractions, places: attractions, trips, reviews });
});
