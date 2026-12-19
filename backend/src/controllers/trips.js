const Trip = require("../models/Trip");
const Attraction = require("../models/Attraction");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");
const { requireId, isId, exactRegex, str } = require("../utils/helpers");

const populateTrip = (q) => q.populate("days.stops.attraction").populate("owner", "name");

// Stops may arrive as { attraction: "<id>" } or { attraction: { _id, ... } } (populated copy
// from the planner). Normalise to ids, drop unknown fields, and check the attractions exist.
async function normaliseDays(days) {
  if (days === undefined) return undefined;
  if (!Array.isArray(days)) throw new AppError("days must be an array.");

  const cleaned = days.map((d, i) => ({
    dayNumber: Number(d?.dayNumber) || i + 1,
    stops: (Array.isArray(d?.stops) ? d.stops : []).map((s) => {
      const raw = s?.attraction;
      const id = raw && typeof raw === "object" ? raw._id : raw;
      if (!isId(id)) throw new AppError("Every stop needs a valid attraction id.");
      return { attraction: String(id), time: str(s.time), note: str(s.note) };
    }),
  }));

  const ids = [...new Set(cleaned.flatMap((d) => d.stops.map((s) => s.attraction)))];
  if (ids.length) {
    const found = await Attraction.countDocuments({ _id: { $in: ids } });
    if (found !== ids.length) throw new AppError("One or more attractions in the trip do not exist.", 400);
  }
  return cleaned;
}

// Estimated budget = sum of ticket prices of all stops
async function computeBudget(days) {
  const ids = [...new Set(days.flatMap((d) => d.stops.map((s) => s.attraction)))];
  if (!ids.length) return 0;
  const prices = Object.fromEntries((await Attraction.find({ _id: { $in: ids } }, "ticketPrice")).map((a) => [String(a._id), a.ticketPrice || 0]));
  return days.reduce((t, d) => t + d.stops.reduce((s, st) => s + (prices[st.attraction] || 0), 0), 0);
}

const canManage = (trip, user) => String(trip.owner._id || trip.owner) === String(user._id) || user.role === "admin";

// GET /api/trips?curated=true&city=   (public) -> [trip]
exports.list = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.curated === "true") filter.isCurated = true;
  else filter.$or = [{ isCurated: true }, { isPublic: true }];
  if (typeof req.query.city === "string" && req.query.city) {
    filter.city = exactRegex(req.query.city);
  }
  res.json(await populateTrip(Trip.find(filter).sort({ createdAt: -1 })));
});

// GET /api/trips/mine (JWT) -> the logged-in user's trips
exports.mine = asyncHandler(async (req, res) => {
  res.json(await populateTrip(Trip.find({ owner: req.user._id }).sort({ updatedAt: -1 })));
});

// GET /api/trips/:id  (curated/public trips for everyone, private ones for the owner/admin)
exports.getOne = asyncHandler(async (req, res) => {
  const trip = await populateTrip(Trip.findById(requireId(req.params.id)));
  if (!trip) throw new AppError("Trip not found", 404);
  const open = trip.isCurated || trip.isPublic;
  if (!open && !(req.user && canManage(trip, req.user))) throw new AppError("Trip not found", 404);
  res.json(trip);
});

// POST /api/trips (JWT)  { title, city, days, isPublic, isCurated(admin only) }
exports.create = asyncHandler(async (req, res) => {
  const title = str(req.body.title);
  if (!title) throw new AppError("Trip title is required.");
  const days = (await normaliseDays(req.body.days)) || [{ dayNumber: 1, stops: [] }];

  const trip = await Trip.create({
    title,
    owner: req.user._id,
    city: str(req.body.city),
    isPublic: req.user.role === "admin" ? !!req.body.isPublic : false,
    isCurated: req.user.role === "admin" ? !!req.body.isCurated : false,
    days,
    budget: await computeBudget(days),
  });
  res.status(201).json(await populateTrip(Trip.findById(trip._id)));
});

// PUT /api/trips/:id (owner or admin)
exports.update = asyncHandler(async (req, res) => {
  const trip = await Trip.findById(requireId(req.params.id));
  if (!trip) throw new AppError("Trip not found", 404);
  if (!canManage(trip, req.user)) throw new AppError("You can only edit your own trips.", 403);

  if (req.body.title !== undefined) {
    const title = str(req.body.title);
    if (!title) throw new AppError("Trip title is required.");
    trip.title = title;
  }
  if (req.body.city !== undefined) trip.city = str(req.body.city);
  if (req.user.role === "admin") {
    if (req.body.isPublic !== undefined) trip.isPublic = !!req.body.isPublic;
    if (req.body.isCurated !== undefined) trip.isCurated = !!req.body.isCurated;
  }
  const days = await normaliseDays(req.body.days);
  if (days) trip.days = days;
  trip.budget = await computeBudget(trip.days.map((d) => ({ stops: d.stops.map((s) => ({ attraction: String(s.attraction) })) })));

  await trip.save();
  res.json(await populateTrip(Trip.findById(trip._id)));
});

// DELETE /api/trips/:id (owner or admin)
exports.remove = asyncHandler(async (req, res) => {
  const trip = await Trip.findById(requireId(req.params.id));
  if (!trip) throw new AppError("Trip not found", 404);
  if (!canManage(trip, req.user)) throw new AppError("You can only delete your own trips.", 403);
  await trip.deleteOne();
  res.json({ message: "Trip deleted" });
});

// POST /api/trips/:id/copy (JWT) - copy a curated/public trip into "My Trips"
exports.copy = asyncHandler(async (req, res) => {
  const src = await Trip.findById(requireId(req.params.id));
  if (!src || !(src.isCurated || src.isPublic || String(src.owner) === String(req.user._id))) {
    throw new AppError("Trip not found", 404);
  }
  const copy = await Trip.create({
    title: `${src.title} (copy)`,
    owner: req.user._id,
    city: src.city,
    days: src.days.map((d) => ({
      dayNumber: d.dayNumber,
      stops: d.stops.map((s) => ({ attraction: s.attraction, time: s.time, note: s.note })),
    })),
    budget: src.budget,
  });
  res.status(201).json(await populateTrip(Trip.findById(copy._id)));
});
