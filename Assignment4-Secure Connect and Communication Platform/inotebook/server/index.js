require("dotenv").config();
const http = require("http");
const express = require("express");
const { Server } = require("socket.io");
const db = require("./config/db");
const logger = require("./middlewares/logger");

if (!process.env.JWT_SECRET) {
  console.error("[server] JWT_SECRET missing. Copy .env.example to .env first.");
  process.exit(1);
}

const CLIENT = process.env.CLIENT_ORIGIN || "http://localhost:5173";
const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: CLIENT, credentials: true } });

db();

const noteRoutes = require("./routes/noteRoutes");
const userRoutes = require("./routes/userRoutes");
const adminRoutes = require("./routes/adminRoutes");

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(logger);

// Minimal CORS so the React dev server can call the API with cookies
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", CLIENT);
  res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.header("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
  res.header("Access-Control-Allow-Credentials", "true");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

app.use("/api/auth", userRoutes); // assignment
// 
 URLs: /api/auth/signup, /api/auth/login
app.use("/user", userRoutes); // lecture URLs: /user/signup, /user/login
app.use("/api/admin", adminRoutes);
app.use("/api", noteRoutes);
app.use((req, res) => res.status(404).json({ message: "Route not found" }));

require("./socket/chat")(io);

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`[server] listening on http://localhost:${PORT}`);
});
