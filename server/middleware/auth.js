import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // 1. Get token from header
      token = req.headers.authorization.split(' ')[1];

      // 2. Verify token
      if (!process.env.JWT_SECRET) {
        return res.status(500).json({ success: false, message: "Server configuration error" });
      }
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // 3. Get user from token
      req.user = await User.findById(decoded.id).select('-password');

      // 4. --- THIS IS THE FIX ---
      // Check if user still exists
      if (!req.user) {
        return res.status(401).json({ success: false, message: 'Not authorized, user not found' });
      }

      // 5. User is valid, continue to the next function
      next();

    } catch (error) {
      // Token is invalid (expired, wrong secret, etc)
      return res.status(401).json({ success: false, message: "Not authorized, token failed" });
    }
  }

  // No token at all
  if (!token) {
    return res.status(401).json({ success: false, message: "Not authorized, no token" });
  }
};

export const requireOwner = async (req, res, next) => {
  // This function now correctly assumes req.user exists,
  // because 'protect' runs first.
  if (req.user.role !== 'owner') {
    return res.status(403).json({ success: false, message: "Access denied, owner role required" });
  }

  next();
};