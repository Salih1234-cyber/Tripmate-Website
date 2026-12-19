// Usage: npm run seed        (wipes users, attractions, trips, reviews and re-creates demo data)
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Attraction = require("../models/Attraction");
const Trip = require("../models/Trip");
const Review = require("../models/Review");
const attractionsData = require("./attractions.json");

const COMMENTS = [
  "Worth the visit. Go early to avoid the crowds.",
  "Beautiful place, the photos do not do it justice.",
  "Good value for the ticket price. Would visit again.",
  "Busy in the afternoon but still great.",
  "A highlight of our trip.",
];

// curated trips: [title, city, [[day stops as [attraction name, time, note]]]]
const CURATED = [
  ["3 Days in Istanbul", "İstanbul", [
    [["Ayasofya Camii (Hagia Sophia)", "09:00", "Morning visit to beat queues"], ["Blue Mosque (Sultanahmet Camii)", "11:30", "Walk across Sultanahmet Square"], ["Grand Bazaar", "14:00", "Lunch and local shopping"]],
    [["Topkapı palace", "09:30", "Courtyards and treasury"], ["Galata Tower", "15:00", "Sunset view over the Bosphorus"]],
    [["Yerebatan Sarnıcı", "10:00", "Cool underground walk"], ["Kadıköy Market & Coastal Line", "13:30", "Street food and waterfront"]],
  ]],
  ["2 Days in Izmir & Coast", "İzmir", [
    [["Izmir Clock Tower (Konak Square)", "10:00", "Morning city walk"], ["Kemeraltı Bazaar", "12:30", "Traditional lunch"]],
    [["Ephesus Ancient City", "09:00", "Take the train or a minibus to Selçuk"], ["Alsancak Kordon", "19:00", "Sea breeze and dinner"]],
  ]],
  ["Cappadocia Weekend", "Nevşehir", [
    [["Göreme Open Air Museum", "09:00", "Frescoed rock churches"], ["Uçhisar Castle", "16:30", "Sunset views"]],
    [["Derinkuyu Underground City", "10:00", "Bring a light jacket"], ["Göreme and Cappadocia Valleys", "14:00", "Valley walk"]],
  ]],
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Promise.all([User.deleteMany(), Attraction.deleteMany(), Trip.deleteMany(), Review.deleteMany()]);

  const admin = await User.create({
    name: "Admin",
    email: (process.env.ADMIN_EMAIL || "admin@tripmate.com").toLowerCase(),
    passwordHash: await bcrypt.hash(process.env.ADMIN_PASSWORD || "Admin123!", 10),
    role: "admin",
  });
  const demoHash = await bcrypt.hash("password123", 10);
  const demoUsers = await User.insertMany(
    ["Elif", "Mert", "Zeynep", "Can"].map((n) => ({ name: n, email: `${n.toLowerCase()}@example.com`, passwordHash: demoHash }))
  );

  const attractions = await Attraction.insertMany(attractionsData);

  // a few reviews per attraction; ratings/reviewCount are then calculated, not hard-coded
  let i = 0;
  for (const a of attractions) {
    for (let u = 0; u < 3; u++, i++) {
      await Review.create({ user: demoUsers[(i + u) % demoUsers.length]._id, attraction: a._id, rating: 4 + ((i + u) % 2 === 0 ? 1 : 0), comment: COMMENTS[i % COMMENTS.length] });
    }
    await Review.recalculate(a._id);
  }

  const byName = Object.fromEntries(attractions.map((a) => [a.name, a]));
  for (const [title, city, days] of CURATED) {
    const mapped = days.map((stops, d) => ({
      dayNumber: d + 1,
      stops: stops.map(([name, time, note]) => {
        if (!byName[name]) throw new Error(`Seed error: unknown attraction "${name}"`);
        return { attraction: byName[name]._id, time, note };
      }),
    }));
    const budget = mapped.reduce((t, d) => t + d.stops.reduce((s, st) => s + (attractions.find((a) => a._id.equals(st.attraction)).ticketPrice || 0), 0), 0);
    await Trip.create({ title, city, owner: admin._id, isCurated: true, isPublic: true, days: mapped, budget });
  }

  console.log(`Seeded: ${attractions.length} attractions, ${demoUsers.length + 1} users, ${CURATED.length} curated trips`);
  console.log(`Admin login: ${admin.email} / ${process.env.ADMIN_PASSWORD || "Admin123!"}`);
  await mongoose.disconnect();
})().catch((e) => { console.error(e); process.exit(1); });
