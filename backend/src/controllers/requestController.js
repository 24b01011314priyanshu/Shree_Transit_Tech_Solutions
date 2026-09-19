const prisma = require("../config/db");
const asyncHandler = require("../utils/asyncHandler");

const getRequests = asyncHandler(async (req, res) => {
  const isAdmin = req.user.role === "ADMIN";
  const requests = await prisma.serviceRequest.findMany({
    where: isAdmin ? {} : { userId: req.user.id },
    orderBy: { createdAt: "desc" },
    include: {
      service: { select: { title: true, slug: true } },
      user: { select: { name: true, email: true } },
    },
  });
  res.json({ success: true, requests });
});

const getRequestById = asyncHandler(async (req, res) => {
  const isAdmin = req.user.role === "ADMIN";
  const request = await prisma.serviceRequest.findUnique({
    where: { id: req.params.id },
    include: {
      service: true,
      user: { select: { name: true, email: true } },
    },
  });
  if (!request) return res.status(404).json({ success: false, message: "Request not found" });
  if (!isAdmin && request.userId !== req.user.id) {
    return res.status(403).json({ success: false, message: "Not authorized to view this request" });
  }
  res.json({ success: true, request });
});

const createRequest = asyncHandler(async (req, res) => {
  const { serviceId, title, description, budget, timeline } = req.body;
  if (!serviceId || !title || !description || !budget || !timeline) {
    return res.status(400).json({ success: false, message: "All fields are required" });
  }
  const request = await prisma.serviceRequest.create({
    data: { serviceId, title, description, budget, timeline, userId: req.user.id },
  });

  await prisma.notification.create({
    data: {
      userId: req.user.id,
      title: "Request submitted",
      message: `Your request "${title}" has been received and is pending review.`,
    },
  });

  res.status(201).json({ success: true, request });
});

const updateRequestStatus = asyncHandler(async (req, res) => {
  const { status, adminNote } = req.body;
  const request = await prisma.serviceRequest.update({
    where: { id: req.params.id },
    data: { status, adminNote },
  });

  await prisma.notification.create({
    data: {
      userId: request.userId,
      title: "Request status updated",
      message: `Your request "${request.title}" is now marked as ${status}.`,
    },
  });

  res.json({ success: true, request });
});

module.exports = { getRequests, getRequestById, createRequest, updateRequestStatus };
