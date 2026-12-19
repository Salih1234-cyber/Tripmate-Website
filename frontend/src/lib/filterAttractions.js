// Pure search / filter / sort logic (Salih).
// Used by the mock API and unit-tested in filterAttractions.test.js.
// The real backend should implement the same query params (see README).

/** lower-case, strip accents, treat Turkish dotless i as i ("Izmir" matches "İzmir") */
export function normalize(text = "") {
  return String(text)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ı/g, "i")
    .toLowerCase();
}

/** "" = no limit, "free" = only free places, "25" = up to $25 */
export function parseMaxPrice(value) {
  if (value === "" || value == null) return Infinity;
  if (value === "free") return 0;
  const n = Number(value);
  return Number.isFinite(n) ? n : Infinity;
}

/**
 * params: { search, city, category, minRating, maxPrice, sort }
 * Every word typed in `search` must appear in the name, city, category or description.
 */
export function filterAttractions(list, params = {}) {
  const { search = "", city = "", category = "", minRating = 0, maxPrice = "", sort = "popular" } = params;
  const words = normalize(search).split(/\s+/).filter(Boolean);
  const priceLimit = parseMaxPrice(maxPrice);

  const result = list.filter((a) => {
    if (city && a.city !== city) return false;
    if (category && a.category !== category) return false;
    if (a.avgRating < Number(minRating)) return false;
    if ((a.ticketPrice ?? 0) > priceLimit) return false;
    if (words.length) {
      const haystack = normalize(`${a.name} ${a.city} ${a.category} ${a.description ?? ""}`);
      if (!words.every((w) => haystack.includes(w))) return false;
    }
    return true;
  });

  const by = {
    popular: (a, b) => (b.reviewCount ?? 0) - (a.reviewCount ?? 0),
    rating: (a, b) => b.avgRating - a.avgRating || (b.reviewCount ?? 0) - (a.reviewCount ?? 0),
    price: (a, b) => (a.ticketPrice ?? 0) - (b.ticketPrice ?? 0) || b.avgRating - a.avgRating,
  };
  return [...result].sort(by[sort] || by.popular);
}
