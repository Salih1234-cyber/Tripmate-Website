const mongoose = require("mongoose");
const AppError = require("./AppError");

const isId = (v) => mongoose.Types.ObjectId.isValid(String(v)) && String(v).length === 24;

function requireId(v, label = "id") {
  if (!isId(v)) throw new AppError(`Invalid ${label}`, 400);
  return String(v);
}

const escapeRegex = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Turkish-friendly search: "istanbul" finds "İstanbul", "nevsehir" finds "Nevşehir", etc.
// (a plain case-insensitive regex treats i / ı / İ as different letters)
const FOLD = { i: "[iıİI]", s: "[sşŞ]", g: "[gğĞ]", u: "[uüÜ]", o: "[oöÖ]", c: "[cçÇ]" };
function foldPattern(text) {
  const base = String(text).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i");
  return [...escapeRegex(base)].map((ch) => FOLD[ch.toLowerCase()] || ch).join("");
}
const searchRegex = (text) => new RegExp(foldPattern(text), "i");
const exactRegex = (text) => new RegExp(`^${foldPattern(text)}$`, "i");

// Only plain strings are accepted (blocks NoSQL operator injection like {"$gt": ""})
const str = (v) => (typeof v === "string" ? v.trim() : "");

module.exports = { isId, requireId, escapeRegex, searchRegex, exactRegex, str };
