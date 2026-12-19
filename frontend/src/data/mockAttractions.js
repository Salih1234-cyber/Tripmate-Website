// Same shape as the Attraction model in the proposal.
export const CITIES = ["Istanbul", "Ankara", "Izmir"];
// Must match the backend enum (backend/src/models/Attraction.js)
export const CATEGORIES = ["Museums", "History", "Nature", "Food"];

export const mockAttractions = [
  {
    _id: "1", name: "Hagia Sophia", city: "Istanbul", country: "Turkey", category: "History",
    description: "Historic mosque and former cathedral with Byzantine architecture and a famous central dome.",
    images: [], location: { lat: 41.0086, lng: 28.9802 }, openingHours: "09:00 - 19:00",
    ticketPrice: 25, avgRating: 4.8, reviewCount: 312,
  },
  {
    _id: "2", name: "Galata Tower", city: "Istanbul", country: "Turkey", category: "History",
    description: "Medieval stone tower with a panoramic view over the Golden Horn and the old city.",
    images: [], location: { lat: 41.0256, lng: 28.9744 }, openingHours: "09:00 - 20:30",
    ticketPrice: 30, avgRating: 4.8, reviewCount: 280,
  },
  {
    _id: "3", name: "Basilica Cistern", city: "Istanbul", country: "Turkey", category: "Museums",
    description: "Underground Byzantine water reservoir supported by 336 columns.",
    images: [], location: { lat: 41.0084, lng: 28.9779 }, openingHours: "09:00 - 18:30",
    ticketPrice: 20, avgRating: 4.7, reviewCount: 198,
  },
  {
    _id: "4", name: "Topkapi Palace", city: "Istanbul", country: "Turkey", category: "Museums",
    description: "Ottoman palace with courtyards, the Harem and a treasury of imperial jewels.",
    images: [], location: { lat: 41.0115, lng: 28.9834 }, openingHours: "09:00 - 18:00",
    ticketPrice: 28, avgRating: 4.7, reviewCount: 175,
  },
  {
    _id: "5", name: "Anitkabir", city: "Ankara", country: "Turkey", category: "History",
    description: "Mausoleum of Mustafa Kemal Ataturk with a museum and ceremonial guard changes.",
    images: [], location: { lat: 39.9255, lng: 32.8369 }, openingHours: "09:00 - 17:00",
    ticketPrice: 0, avgRating: 4.9, reviewCount: 210,
  },
  {
    _id: "6", name: "Kemeralti Bazaar", city: "Izmir", country: "Turkey", category: "Food",
    description: "Historic market district with street food, coffee houses and small workshops.",
    images: [], location: { lat: 38.4189, lng: 27.1287 }, openingHours: "08:00 - 19:00",
    ticketPrice: 0, avgRating: 4.5, reviewCount: 96,
  },
  {
    _id: "7", name: "Blue Mosque", city: "Istanbul", country: "Turkey", category: "History",
    description: "Ottoman mosque known for its six minarets and thousands of blue Iznik tiles.",
    images: [], location: { lat: 41.0054, lng: 28.9768 }, openingHours: "08:30 - 18:00",
    ticketPrice: 0, avgRating: 4.7, reviewCount: 240,
  },
  {
    _id: "8", name: "Grand Bazaar", city: "Istanbul", country: "Turkey", category: "Food",
    description: "One of the oldest covered markets in the world, with more than 4,000 shops.",
    images: [], location: { lat: 41.0107, lng: 28.968 }, openingHours: "08:30 - 19:00",
    ticketPrice: 0, avgRating: 4.4, reviewCount: 190,
  },
  {
    _id: "9", name: "Emirgan Park", city: "Istanbul", country: "Turkey", category: "Nature",
    description: "Large park on the Bosphorus, famous for its tulip festival every spring.",
    images: [], location: { lat: 41.1087, lng: 29.0553 }, openingHours: "06:00 - 22:00",
    ticketPrice: 0, avgRating: 4.6, reviewCount: 88,
  },
  {
    _id: "10", name: "Ankara Castle", city: "Ankara", country: "Turkey", category: "History",
    description: "Old citadel above the city with narrow streets, cafes and wide views.",
    images: [], location: { lat: 39.941, lng: 32.864 }, openingHours: "08:30 - 17:30",
    ticketPrice: 5, avgRating: 4.4, reviewCount: 74,
  },
  {
    _id: "11", name: "Kadifekale", city: "Izmir", country: "Turkey", category: "Nature",
    description: "Hilltop fortress with a sunset view over the Gulf of Izmir.",
    images: [], location: { lat: 38.4108, lng: 27.1442 }, openingHours: "Open all day",
    ticketPrice: 0, avgRating: 4.5, reviewCount: 61,
  },
];

export const mockReviews = [
  { _id: "r1", attraction: "1", user: { name: "Elif" }, rating: 5, comment: "Go early in the morning to avoid the queue.", createdAt: "2026-09-12" },
  { _id: "r2", attraction: "1", user: { name: "Mark" }, rating: 4, comment: "Beautiful inside, but very crowded in summer.", createdAt: "2026-08-03" },
  { _id: "r3", attraction: "2", user: { name: "Sara" }, rating: 5, comment: "Best sunset view in the city.", createdAt: "2026-10-01" },
];
