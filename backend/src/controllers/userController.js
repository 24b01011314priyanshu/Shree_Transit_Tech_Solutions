const prisma = require("../config/db");
const asyncHandler = require("../utils/asyncHandler");

function sanitize(user) {
  const { password, ...rest } = user;
  return rest;
}

const getUsers = asyncHandler(async (req, res) => {
  const users = await prisma.user.findMany({ orderBy: { createdAt: "desc" } });
  res.json({ success: true, users: users.map(sanitize) });
});

const getUserById = asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.params.id },
    include: { requests: { include: { service: true } } },
  });
  if (!user) return res.status(404).json({ success: false, message: "User not found" });
  res.json({ success: true, user: sanitize(user) });
});

const updateUser = asyncHandler(async (req, res) => {
  const { isActive, role } = req.body;
  const data = {};
  if (isActive !== undefined) data.isActive = isActive;
  if (role !== undefined) data.role = role;
  const user = await prisma.user.update({ where: { id: req.params.id }, data });
  res.json({ success: true, user: sanitize(user) });
});

const deleteUser = asyncHandler(async (req, res) => {
  await prisma.user.delete({ where: { id: req.params.id } });
  res.json({ success: true, message: "User deleted" });
});

module.exports = { getUsers, getUserById, updateUser, deleteUser };
