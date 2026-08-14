import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config/env.js";

// Verifies the JWT sent in the Authorization header and attaches the
// decoded payload (id, role, court_id, station_id...) to req.user.
// One function for every role - there's nothing role-specific to check
// here anymore since it's all one Users table.
export const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Authentication token is missing or invalid",
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};

// Restricts a route to specific roles, e.g.:
//   router.post("/approve", authenticate, requireRole("court_staff"), ...)
export const requireRole =
  (...roles) =>
  (req, res, next) => {
    if (!roles.includes(req.user?.role)) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to perform this action",
      });
    }
    next();
  };
