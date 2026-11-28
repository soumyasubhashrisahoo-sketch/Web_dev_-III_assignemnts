const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const userSchema = require("../models/user");
const appEvents = require("../events/appEvents");

const signToken = (user) =>
  jwt.sign({ id: user._id, username: user.username, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "2h",
  });

const setCookie = (res, token) =>
  res.cookie("token", token, { httpOnly: true, sameSite: "lax", maxAge: 2 * 60 * 60 * 1000 });

// One user shape for every response (the React UIs read name, email, date)
const publicUser = (u) => ({
  id: u._id,
  username: u.username,
  name: u.username,
  email: u.email,
  course: u.course,
  age: u.age,
  role: u.role,
  date: u.createdAt,
});

const signup = async (req, res) => {
  try {
    const username = (req.body.username || req.body.name || "").trim(); // lecture UI sends "name"
    const { email, password, course, age } = req.body;

    if (!username || !email || !password)
      return res.status(400).json({ message: "Name, email and password are required" });
    if (username.length < 3) return res.status(400).json({ message: "Name must be at least 3 characters" });
    if (password.length < 5) return res.status(400).json({ message: "Password must be at least 5 characters" });

    const exists = await userSchema.findOne({ $or: [{ email: email.toLowerCase() }, { username }] });
    if (exists) return res.status(409).json({ message: "Username or email already in use" });

    const hash = await bcrypt.hash(password, 10);
    const role = email.toLowerCase() === (process.env.ADMIN_EMAIL || "").toLowerCase() ? "admin" : "user";

    const data = { username, email, password: hash, role };
    if (course) data.course = course;
    if (age) data.age = age;
    const user = await userSchema.create(data);

    const token = signToken(user);
    setCookie(res, token); // signed in straight after signup
    appEvents.emit("user:registered", user);
    res.status(201).json({ message: "User registered", token, ...publicUser(user) });
  } catch (err) {
    if (err.name === "ValidationError") return res.status(400).json({ message: err.message });
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: "Email and password are required" });

    const user = await userSchema.findOne({ email: email.toLowerCase() });
    // Same message for both cases so attackers can't tell which part was wrong
    if (!user || !(await bcrypt.compare(password, user.password)))
      return res.status(401).json({ message: "Incorrect email or password" });

    const token = signToken(user);
    setCookie(res, token);
    appEvents.emit("user:login", user);
    res.status(200).json({ message: "Login successful", token, ...publicUser(user) });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

const logout = (req, res) => {
  res.clearCookie("token");
  res.status(200).json({ message: "Logged out" });
};

const getUser = async (req, res) => {
  try {
    const user = await userSchema.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.status(200).json(publicUser(user));
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

module.exports = { signup, login, logout, getUser };
