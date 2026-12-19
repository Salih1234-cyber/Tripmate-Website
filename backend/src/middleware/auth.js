const jwt = require("jsonwebtoken");
const User = require("../models/User");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");

// Requires a valid "Authorization: Bearer <token>" header
exports.protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) throw new AppError("Not authenticated. Please log in.", 401);

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new AppError("Invalid or expired token. Please log in again.", 401);
  }
  const user = await User.findById(payload.id);
  if (!user) throw new AppError("This account no longer exists.", 401);
  req.user = user;
  next();
});

// Like protect, but guests are allowed through (req.user stays undefined)
exports.optionalAuth = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || "";
  if (!header.startsWith("Bearer ")) return next();
  try {
    const payload = jwt.verify(header.slice(7), process.env.JWT_SECRET);
    req.user = await User.findById(payload.id);
  } catch {
    /* ignore invalid token for optional auth */
  }
  next();
});

exports.adminOnly = (req, res, next) => {
  if (req.user?.role !== "admin") return next(new AppError("Admin access required.", 403));
  next();
};
