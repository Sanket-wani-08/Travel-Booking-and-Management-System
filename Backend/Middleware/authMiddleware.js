import jwt from "jsonwebtoken";
import User from "../Models/User.js";

// Protect routes - requires valid JWT Bearer token
export const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      token = req.headers.authorization.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || "fallback_secret_key");

      const user = await User.findById(decoded.id).select("-password");

      if (!user) {
        return res.status(401).json({
          success: false,
          message: "User account associated with this token no longer exists"
        });
      }

      req.user = user;
      return next();
    } catch (error) {
      console.error("Auth Token Verification Error:", error.message);
      return res.status(401).json({
        success: false,
        message: "Not authorized, token invalid or expired"
      });
    }
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Not authorized, no token provided. Please log in."
    });
  }
};

// Admin authorization middleware
export const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    return next();
  }
  return res.status(403).json({
    success: false,
    message: "Forbidden: Access restricted to Administrator accounts only"
  });
};

//user authorization Middleware
export const useronly = (req, res, next) => {
  if (req.user && req.user.role === "user") {
    return next();
  }
  return res.status(403).json({
    success: false,
    message: "Forbidden: Access restricted to Customer accounts only"
  })
}
