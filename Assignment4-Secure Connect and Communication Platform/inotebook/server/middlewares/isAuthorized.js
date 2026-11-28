const jwt = require("jsonwebtoken");

function parseCookies(raw = "") {
  return raw.split(";").reduce((acc, part) => {
    const [k, ...v] = part.trim().split("=");
    if (k) acc[k] = decodeURIComponent(v.join("="));
    return acc;
  }, {});
}

// Token comes from the Authorization header or the "token" cookie
function getToken(req) {
  const header = req.headers.authorization;
  if (header && header.startsWith("Bearer ")) return header.slice(7);
  return parseCookies(req.headers.cookie).token || null;
}

// Protected routes: a valid JWT is required
const isAuthorized = (req, res, next) => {
  const token = getToken(req);
  if (!token) return res.status(403).json({ message: "No token provided" });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET); // { id, username, role }
    next();
  } catch {
    res.status(401).json({ message: "Invalid or expired token" });
  }
};

// Session check used when asking "who am I?" (friendly 401 instead of 403)
const isLoggedIn = (req, res, next) => {
  const token = getToken(req);
  if (!token) return res.status(401).json({ message: "Please log in first" });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: "Your session has expired. Please log in again" });
  }
};

// RBAC: only the listed roles may continue (use after isAuthorized)
const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ message: "Access denied: insufficient role" });
  }
  next();
};

module.exports = { isAuthorized, isLoggedIn, authorize, parseCookies };
