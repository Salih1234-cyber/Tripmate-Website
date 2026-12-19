const fs = require("fs");
const path = require("path");
const Attraction = require("../models/Attraction");
const Review = require("../models/Review");
const Trip = require("../models/Trip");
const User = require("../models/User");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");
const { requireId, searchRegex, exactRegex, str } = require("../utils/helpers");

const FIELDS = ["name", "city", "country", "category", "description", "images", "location", "openingHours", "ticketPrice"];

// Only whitelisted fields; avgRating / reviewCount are computed from reviews
function pickFields(body) {
  const data = {};
  for (const f of FIELDS) if (body[f] !== undefined) data[f] = body[f];
  for (const f of ["name", "city", "country", "category", "description", "openingHours"]) {
    if (data[f] !== undefined) data[f] = str(data[f]);
  }
  if (data.images !== undefined) {
    if (!Array.isArray(data.images)) throw new AppError("images must be an array of URLs.");
    data.images = data.images.filter((u) => typeof u === "string" && u.trim()).map((u) => u.trim());
  }
  if (data.location) {
    data.location = { lat: Number(data.location.lat), lng: Number(data.location.lng) };
  }
  if (data.ticketPrice !== undefined) data.ticketPrice = Number(data.ticketPrice);
  return data;
}

// GET /api/attractions?search&city&category&minRating&maxPrice&sort
// sort: popular (default) | rating | price | priceAsc
exports.list = asyncHandler(async (req, res) => {
  const { search, city, category, minRating, maxPrice, sort = "popular" } = req.query;
  const filter = {};

  if (typeof search === "string" && search.trim()) {
    const rx = searchRegex(search.trim());
    filter.$or = [{ name: rx }, { city: rx }, { description: rx }];
  }
  if (typeof city === "string" && city) filter.city = exactRegex(city);
  if (typeof category === "string" && category) filter.category = category;
  if (minRating !== undefined && minRating !== "" && Number(minRating) > 0) filter.avgRating = { $gte: Number(minRating) };
  if (maxPrice !== undefined && maxPrice !== "" && !Number.isNaN(Number(maxPrice))) {
    filter.ticketPrice = { $lte: Number(maxPrice) };
  }

  const sorts = {
    popular: { reviewCount: -1, avgRating: -1 },
    rating: { avgRating: -1, reviewCount: -1 },
    price: { ticketPrice: 1 },
    priceAsc: { ticketPrice: 1 },
  };
  const list = await Attraction.find(filter).sort(sorts[sort] || sorts.popular);
  res.json(list);
});

// GET /api/attractions/:id
exports.getOne = asyncHandler(async (req, res) => {
  const attraction = await Attraction.findById(requireId(req.params.id));
  if (!attraction) throw new AppError("Attraction not found", 404);
  res.json(attraction);
});

// POST /api/attractions (admin)
exports.create = asyncHandler(async (req, res) => {
  const attraction = await Attraction.create(pickFields(req.body));
  res.status(201).json(attraction);
});

// PUT /api/attractions/:id (admin)
exports.update = asyncHandler(async (req, res) => {
  const attraction = await Attraction.findByIdAndUpdate(requireId(req.params.id), pickFields(req.body), {
    new: true,
    runValidators: true,
  });
  if (!attraction) throw new AppError("Attraction not found", 404);
  res.json(attraction);
});

// DELETE /api/attractions/:id (admin) - also cleans up everything that references it
exports.remove = asyncHandler(async (req, res) => {
  const id = requireId(req.params.id);
  const attraction = await Attraction.findByIdAndDelete(id);
  if (!attraction) throw new AppError("Attraction not found", 404);

  await Promise.all([
    Review.deleteMany({ attraction: id }),
    User.updateMany({ favorites: id }, { $pull: { favorites: id } }),
    Trip.updateMany({}, { $pull: { "days.$[].stops": { attraction: id } } }),
  ]);
  for (const url of attraction.images) deleteLocalImage(url);
  res.json({ message: "Attraction deleted" });
});

// POST /api/attractions/:id/images (admin) multipart field "images"
exports.uploadImages = asyncHandler(async (req, res) => {
  const attraction = await Attraction.findById(requireId(req.params.id));
  if (!attraction) {
    (req.files || []).forEach((f) => fs.unlink(f.path, () => {}));
    throw new AppError("Attraction not found", 404);
  }
  if (!req.files?.length) throw new AppError("No image uploaded (use field name 'images').");
  attraction.images.push(...req.files.map((f) => `/uploads/${f.filename}`));
  await attraction.save();
  res.json(attraction);
});

// DELETE /api/attractions/:id/images  { url } (admin)
exports.removeImage = asyncHandler(async (req, res) => {
  const attraction = await Attraction.findById(requireId(req.params.id));
  if (!attraction) throw new AppError("Attraction not found", 404);
  const url = str(req.body.url);
  attraction.images = attraction.images.filter((u) => u !== url);
  await attraction.save();
  deleteLocalImage(url);
  res.json(attraction);
});

function deleteLocalImage(url) {
  if (typeof url === "string" && url.startsWith("/uploads/")) {
    fs.unlink(path.join(__dirname, "..", "..", "uploads", path.basename(url)), () => {});
  }
}
