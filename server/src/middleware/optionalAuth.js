const jwt = require("jsonwebtoken");

function optionalAuth(req, res, next) {
  const token = req.cookies?.token;
  if (!token) return next();
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = payload;
  } catch (e) {
    // ignore invalid tokens for public endpoints
  }
  return next();
}

module.exports = { optionalAuth };

