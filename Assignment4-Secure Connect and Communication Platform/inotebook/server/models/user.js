const mongoose = require("mongoose");

// Same fields as the lecture model (name, email, course, password, age)
// plus a role for RBAC. "course" and "age" are optional so the React signup form works.
const user = new mongoose.Schema(
  {
    username: { type: String, required: true, trim: true, minlength: 3, unique: true },
    email: { type: String, required: true, lowercase: true, trim: true, unique: true },
    course: { type: String, enum: ["BCA", "BTECH", "BSC"] },
    password: { type: String, required: true }, // bcrypt hash (60 chars), so no maxLength here
    age: { type: Number, min: 18, max: 60 },
    role: { type: String, enum: ["user", "admin"], default: "user" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("user", user);
