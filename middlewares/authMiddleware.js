const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Protect API routes — returns JSON errors
const protect = async (req, res, next) => {
  let token;

  // Check Authorization header first, then cookie
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies.token) {
    token = req.cookies.token;
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized, no token' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'User not found' });
    }
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Token invalid or expired' });
  }
};

// Protect VIEW routes — redirects to login on failure
const protectView = async (req, res, next) => {
  const token = req.cookies.token;

  if (!token) {
    return res.redirect('/login?error=Please+login+to+continue');
  }

  try {
    const jwt = require('jsonwebtoken');
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user) return res.redirect('/login');
    next();
  } catch {
    res.clearCookie('token');
    return res.redirect('/login?error=Session+expired,+please+login+again');
  }
};

// Redirect logged-in users away from login/register pages
const redirectIfLoggedIn = (req, res, next) => {
  const token = req.cookies.token;
  if (!token) return next();
  try {
    const jwt = require('jsonwebtoken');
    jwt.verify(token, process.env.JWT_SECRET);
    return res.redirect('/dashboard');
  } catch {
    next();
  }
};

module.exports = { protect, protectView, redirectIfLoggedIn };
