require("dotenv").config();
const app = require("./app");
const connectDB = require("./config/db");

const PORT = process.env.PORT || 5000;

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is not set in .env");
  process.exit(1);
}

connectDB()
  .then(() => app.listen(PORT, () => console.log(`TripMate API running on http://localhost:${PORT}/api`)))
  .catch((err) => {
    console.error("Failed to start:", err.message);
    process.exit(1);
  });
