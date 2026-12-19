const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");
const { str } = require("../utils/helpers");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });

// POST /api/auth/register  { name, email, password } -> { token, user }
exports.register = asyncHandler(async (req, res) => {
  const name = str(req.body.name);
  const email = str(req.body.email).toLowerCase();
  const password = typeof req.body.password === "string" ? req.body.password : "";

  if (name.length < 2) throw new AppError("Name must be at least 2 characters.");
  if (!EMAIL_RE.test(email)) throw new AppError("Please enter a valid email.");
  if (password.length < 6) throw new AppError("Password must be at least 6 characters.");
  if (await User.exists({ email })) throw new AppError("Email is already registered.", 409);

  // role is never taken from the request: public sign-ups are always "user"
  const user = await User.create({ name, email, passwordHash: await bcrypt.hash(password, 10), role: "user" });
  res.status(201).json({ token: signToken(user), user: user.toPublic() });
});

// POST /api/auth/login  { email, password } -> { token, user }
exports.login = asyncHandler(async (req, res) => {
  const email = str(req.body.email).toLowerCase();
  const password = typeof req.body.password === "string" ? req.body.password : "";
  if (!email || !password) throw new AppError("Email and password are required.");

  const user = await User.findOne({ email }).select("+passwordHash");
  // same message for unknown email and wrong password
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new AppError("Wrong email or password.", 401);
  }
  res.json({ token: signToken(user), user: user.toPublic() });
});

// GET /api/auth/me -> user
exports.me = (req, res) => res.json(req.user.toPublic());
