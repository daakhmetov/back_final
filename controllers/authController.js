const jwt = require("jsonwebtoken");
// NOTE: On Linux (e.g., Render) file paths are case-sensitive.
// The model file is `models/user.js`, so require it with the correct casing.
const User = require("../models/user");

const signToken = (user) =>
  jwt.sign(
    { id: user._id.toString(), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );

exports.register = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ status: "error", message: "Email and password are required" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ status: "error", message: "User already exists" });
    }

    const user = await User.create({ email, password });
    const token = signToken(user);

    res.status(201).json({
      status: "success",
      token,
      data: { user: { id: user._id, email: user.email, role: user.role } },
    });
  } catch (error) {
    next(error);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ status: "error", message: "Email and password are required" });
    }

    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      return res.status(401).json({ status: "error", message: "Invalid email or password" });
    }

    const ok = await user.comparePassword(password);
    if (!ok) {
      return res.status(401).json({ status: "error", message: "Invalid email or password" });
    }

    const token = signToken(user);

    res.status(200).json({
      status: "success",
      token,
      data: { user: { id: user._id, email: user.email, role: user.role } },
    });
  } catch (error) {
    next(error);
  }
};
