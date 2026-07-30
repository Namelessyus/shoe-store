const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { User } = require("../models");

function setAuthCookie(res, token) {
  res.cookie("token", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

function signToken(user) {
  return jwt.sign(
    {
      user_id: user.user_id,
      email: user.email,
      role: user.role,
      name: user.name,
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" },
  );
}

function formatUser(userDoc) {
  return {
    user_id: userDoc._id.toString(),
    name: userDoc.name,
    email: userDoc.email,
    role: userDoc.role,
  };
}

async function register(req, res, next) {
  try {
    const { name, email, password } = req.body || {};
    if (!name || !email || !password)
      return res.status(400).json({ message: "Missing required fields" });

    const existing = await User.findOne({ email }).lean();
    if (existing)
      return res.status(409).json({ message: "Email already in use" });

    const hashed = await bcrypt.hash(password, 10);
    const userDoc = await User.create({
      name,
      email,
      password: hashed,
      role: "customer",
    });

    const user = formatUser(userDoc);
    const token = signToken(user);
    setAuthCookie(res, token);
    return res.status(201).json({ user });
  } catch (err) {
    return next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};
    if (!email || !password)
      return res.status(400).json({ message: "Missing required fields" });

    const userDoc = await User.findOne({ email });
    if (!userDoc)
      return res.status(401).json({ message: "Invalid credentials" });

    if (userDoc.is_deleted)
      return res.status(403).json({ message: "This account has been deleted" });

    const ok = await bcrypt.compare(password, userDoc.password);
    if (!ok) return res.status(401).json({ message: "Invalid credentials" });

    const user = formatUser(userDoc);
    const token = signToken(user);
    setAuthCookie(res, token);
    return res.json({ user });
  } catch (err) {
    return next(err);
  }
}

async function logout(req, res) {
  res.clearCookie("token", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
  return res.json({ message: "Logged out" });
}

async function me(req, res) {
  return res.json({
    user: {
      user_id: req.user.user_id,
      email: req.user.email,
      role: req.user.role,
      name: req.user.name,
    },
  });
}

module.exports = { register, login, logout, me };
