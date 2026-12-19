const router = require("express").Router();
const { protect, optionalAuth, adminOnly } = require("../middleware/auth");
const upload = require("../middleware/upload");
const auth = require("../controllers/auth");
const attractions = require("../controllers/attractions");
const reviews = require("../controllers/reviews");
const trips = require("../controllers/trips");
const users = require("../controllers/users");

// auth
router.post("/auth/register", auth.register);
router.post("/auth/login", auth.login);
router.get("/auth/me", protect, auth.me);

// attractions
router.get("/attractions", attractions.list);
router.get("/attractions/:id", attractions.getOne);
router.post("/attractions", protect, adminOnly, attractions.create);
router.put("/attractions/:id", protect, adminOnly, attractions.update);
router.delete("/attractions/:id", protect, adminOnly, attractions.remove);
router.post("/attractions/:id/images", protect, adminOnly, upload.array("images", 5), attractions.uploadImages);
router.delete("/attractions/:id/images", protect, adminOnly, attractions.removeImage);

// reviews
router.get("/reviews", reviews.list);
router.post("/reviews", protect, reviews.create);
router.put("/reviews/:id", protect, reviews.update);
router.delete("/reviews/:id", protect, reviews.remove);

// trips  (/mine must be declared before /:id)
router.get("/trips", trips.list);
router.get("/trips/mine", protect, trips.mine);
router.get("/trips/:id", optionalAuth, trips.getOne);
router.post("/trips", protect, trips.create);
router.post("/trips/:id/copy", protect, trips.copy);
router.put("/trips/:id", protect, trips.update);
router.delete("/trips/:id", protect, trips.remove);

// users
router.get("/users/me", protect, users.getMe);
router.put("/users/me", protect, users.updateMe);
router.get("/users/me/stats", protect, users.myStats);
router.get("/users/favorites", protect, users.getFavorites);
router.post("/users/favorites/:attractionId", protect, users.addFavorite);
router.delete("/users/favorites/:attractionId", protect, users.removeFavorite);
router.get("/users", protect, adminOnly, users.listUsers);
router.delete("/users/:id", protect, adminOnly, users.deleteUser);

// admin dashboard
router.get("/admin/stats", protect, adminOnly, users.stats);

module.exports = router;
