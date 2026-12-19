const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 60 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    favorites: [{ type: mongoose.Schema.Types.ObjectId, ref: "Attraction" }],
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

// What the frontend gets back: { _id, name, email, role }
userSchema.methods.toPublic = function () {
  return { _id: this._id, name: this.name, email: this.email, role: this.role };
};

module.exports = mongoose.model("User", userSchema);
