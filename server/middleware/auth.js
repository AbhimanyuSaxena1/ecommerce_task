const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Verify JWT stored in HttpOnly cookie
const protect = async (req, res, next) => {
  try {
    const token = req.cookies?.token;

    if (!token) {
      return res.status(401).json({ message: 'Authentication required. Please log in.' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-passwordHash -otpHash');

    if (!user) {
      return res.status(401).json({ message: 'Session invalid. User not found.' });
    }

    if (!user.isVerified) {
      return res.status(403).json({ message: 'Please verify your email address first.' });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Session expired or invalid. Please log in again.' });
  }
};

// Restrict access to specific role(s)
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Access denied. Requires ${roles.join(' or ')} privileges.`,
      });
    }
    next();
  };
};

module.exports = { protect, authorizeRoles };