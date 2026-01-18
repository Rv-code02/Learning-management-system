import jwt from "jsonwebtoken";
import User from "../models/User.js";

/**
 * Protect routes — verifies JWT and attaches user to req.user
 */
export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer")) {
      return res.status(401).json({ message: "No token provided" });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    // Attach user to request
    req.user = user;
    next();
  } catch (err) {
    console.error("Auth error:", err.message);
    return res.status(401).json({ message: "Not authorized, token failed" });
  }
};

/**
 * Generic role-based guard (recommended)
 */
export const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Access denied. Requires role: ${roles.join(", ")}`,
      });
    }
    next();
  };
};

/* ======== Role-specific wrappers (clean & simple) ======== */

export const adminOnly = restrictTo("admin");
export const teacherOnly = restrictTo("teacher");
export const studentOnly = restrictTo("student");
export const parentOnly = restrictTo("parent");
