// Authentication and authorization middleware.
import jwt from "jsonwebtoken";
import { getJwtSecret } from "../server/config.js";

// Verifies the JWT signature (not just decodes it) and attaches the user to req.
export const requireAuth = (req, res, next) => {
  const header = req.headers["authorization"] || "";
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ message: "Access denied" });
  }

  try {
    const payload = jwt.verify(token, getJwtSecret());
    req.user = { userId: payload.userId, userType: payload.userType };
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

// Must run after requireAuth.
export const requireAdmin = (req, res, next) => {
  if (req.user?.userType !== "admin") {
    return res.status(403).json({ message: "Forbidden" });
  }
  next();
};
