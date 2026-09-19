const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const prisma = require("../config/db");
const generateToken = require("../utils/generateToken");
const asyncHandler = require("../utils/asyncHandler");

function sanitize(user) {
  const { password, ...rest } = user;
  return rest;
}

const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: "Name, email and password are required" });
  }
  if (password.length < 6) {
    return res.status(400).json({ success: false, message: "Password must be at least 6 characters" });
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return res.status(409).json({ success: false, message: "An account with this email already exists" });
  }

  const hashed = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { name, email, password: hashed, phone, role: "USER" },
  });

  const token = generateToken(user);
  res.status(201).json({ success: true, token, user: sanitize(user) });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, message: "Email and password are required" });
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return res.status(401).json({ success: false, message: "Invalid email or password" });
  }
  if (!user.isActive) {
    return res.status(403).json({ success: false, message: "This account has been deactivated" });
  }

  const match = await bcrypt.compare(password, user.password);
  if (!match) {
    return res.status(401).json({ success: false, message: "Invalid email or password" });
  }

  const token = generateToken(user);
  res.json({ success: true, token, user: sanitize(user) });
});

const adminLogin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || user.role !== "ADMIN") {
    return res.status(401).json({ success: false, message: "Invalid admin credentials" });
  }
  const match = await bcrypt.compare(password, user.password);
  if (!match) {
    return res.status(401).json({ success: false, message: "Invalid admin credentials" });
  }
  const token = generateToken(user);
  res.json({ success: true, token, user: sanitize(user) });
});

const me = asyncHandler(async (req, res) => {
  res.json({ success: true, user: sanitize(req.user) });
});

const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  const match = await bcrypt.compare(currentPassword, user.password);
  if (!match) {
    return res.status(400).json({ success: false, message: "Current password is incorrect" });
  }
  const hashed = await bcrypt.hash(newPassword, 10);
  await prisma.user.update({ where: { id: user.id }, data: { password: hashed } });
  res.json({ success: true, message: "Password updated successfully" });
});

const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone } = req.body;
  const user = await prisma.user.update({
    where: { id: req.user.id },
    data: { name, phone },
  });
  res.json({ success: true, user: sanitize(user) });
});

// Local-dev password reset flow: generates a reset token and logs the reset link to the
// server console (no SMTP is configured in this project). In production, wire this up to
// an email provider and send the link by email instead of logging it.
const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });

  // Always return a generic success message so we don't leak which emails are registered
  if (!user) {
    return res.json({ success: true, message: "If that email exists, a reset link has been generated." });
  }

  const token = crypto.randomBytes(32).toString("hex");
  const expiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

  await prisma.user.update({
    where: { id: user.id },
    data: { resetToken: token, resetTokenExpiry: expiry },
  });

  const resetUrl = `${process.env.CLIENT_URL || "http://localhost:5173"}/reset-password/${token}`;
  console.log(`[Password reset] Link for ${email}: ${resetUrl}`);

  res.json({
    success: true,
    message: "If that email exists, a reset link has been generated.",
    // Included here only because there is no email service wired up for local development.
    devResetUrl: resetUrl,
  });
});

const resetPassword = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const { password } = req.body;

  if (!password || password.length < 6) {
    return res.status(400).json({ success: false, message: "Password must be at least 6 characters" });
  }

  const user = await prisma.user.findFirst({
    where: { resetToken: token, resetTokenExpiry: { gt: new Date() } },
  });
  if (!user) {
    return res.status(400).json({ success: false, message: "Reset link is invalid or has expired" });
  }

  const hashed = await bcrypt.hash(password, 10);
  await prisma.user.update({
    where: { id: user.id },
    data: { password: hashed, resetToken: null, resetTokenExpiry: null },
  });

  res.json({ success: true, message: "Password reset successfully. You can now log in." });
});

module.exports = {
  register,
  login,
  adminLogin,
  me,
  changePassword,
  updateProfile,
  forgotPassword,
  resetPassword,
};
