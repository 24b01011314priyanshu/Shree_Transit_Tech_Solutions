const slugify = require("slugify");
const prisma = require("../config/db");
const asyncHandler = require("../utils/asyncHandler");

const getServices = asyncHandler(async (req, res) => {
  const isAdmin = req.user && req.user.role === "ADMIN";
  const services = await prisma.service.findMany({
    where: isAdmin ? {} : { isActive: true },
    orderBy: { createdAt: "desc" },
  });
  res.json({ success: true, services });
});

const getServiceById = asyncHandler(async (req, res) => {
  const service = await prisma.service.findFirst({
    where: { OR: [{ id: req.params.id }, { slug: req.params.id }] },
  });
  if (!service) return res.status(404).json({ success: false, message: "Service not found" });
  res.json({ success: true, service });
});

const createService = asyncHandler(async (req, res) => {
  const { title, shortDescription, fullDescription, icon, features, startingPrice } = req.body;
  const slug = slugify(title, { lower: true, strict: true });
  const service = await prisma.service.create({
    data: {
      title,
      slug,
      shortDescription,
      fullDescription,
      icon: icon || "Sparkles",
      features: features || [],
      startingPrice: startingPrice ? Number(startingPrice) : null,
    },
  });
  res.status(201).json({ success: true, service });
});

const updateService = asyncHandler(async (req, res) => {
  const { title, shortDescription, fullDescription, icon, features, startingPrice, isActive } = req.body;
  const data = { shortDescription, fullDescription, icon, features, isActive };
  if (title) {
    data.title = title;
    data.slug = slugify(title, { lower: true, strict: true });
  }
  if (startingPrice !== undefined) data.startingPrice = startingPrice ? Number(startingPrice) : null;

  const service = await prisma.service.update({ where: { id: req.params.id }, data });
  res.json({ success: true, service });
});

const deleteService = asyncHandler(async (req, res) => {
  await prisma.service.delete({ where: { id: req.params.id } });
  res.json({ success: true, message: "Service deleted" });
});

module.exports = { getServices, getServiceById, createService, updateService, deleteService };
