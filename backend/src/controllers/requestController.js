const prisma = require("../config/db");
const asyncHandler = require("../utils/asyncHandler");

// Admin sirf in statuses tak ja sakta hai. COMPLETED / CANCELLED sirf USER ki consent se.
const ADMIN_ALLOWED = ["PENDING", "IN_PROGRESS", "AWAITING_CONFIRMATION"];
const CLOSED = ["COMPLETED", "CANCELLED"];

const label = (s) => s.replaceAll("_", " ").toLowerCase();

// Status change + timeline entry ek saath (transaction)
async function applyChange({ request, toStatus, note, actor, extraData = {} }) {
  const [updated] = await prisma.$transaction([
    prisma.serviceRequest.update({
      where: { id: request.id },
      data: { status: toStatus, ...extraData },
    }),
    prisma.requestUpdate.create({
      data: {
        requestId: request.id,
        fromStatus: request.status,
        toStatus,
        note: note || null,
        actorRole: actor.role,
        actorName: actor.name,
      },
    }),
  ]);
  return updated;
}

async function notifyAdmins(title, message) {
  const admins = await prisma.user.findMany({ where: { role: "ADMIN", isActive: true }, select: { id: true } });
  if (admins.length) {
    await prisma.notification.createMany({ data: admins.map((a) => ({ userId: a.id, title, message })) });
  }
}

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
      updates: { orderBy: { createdAt: "asc" } },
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
    data: {
      serviceId, title, description, budget, timeline, userId: req.user.id,
      updates: {
        create: {
          toStatus: "PENDING",
          note: "Request submitted",
          actorRole: req.user.role,
          actorName: req.user.name,
        },
      },
    },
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

// ADMIN: status / note update (COMPLETED aur CANCELLED set nahi kar sakta)
const updateRequestStatus = asyncHandler(async (req, res) => {
  const { status, adminNote } = req.body;
  const request = await prisma.serviceRequest.findUnique({ where: { id: req.params.id } });
  if (!request) return res.status(404).json({ success: false, message: "Request not found" });

  if (CLOSED.includes(request.status)) {
    return res.status(400).json({ success: false, message: "This request is already closed by the user." });
  }
  if (!ADMIN_ALLOWED.includes(status)) {
    return res.status(403).json({
      success: false,
      message: "Only the user can mark a request as completed or cancelled. Use 'Awaiting confirmation' instead.",
    });
  }
  const note = adminNote?.trim();
  if (status === request.status && !note) {
    return res.status(400).json({ success: false, message: "Nothing to update." });
  }

  const updated = await applyChange({
    request, toStatus: status, note, actor: req.user,
    extraData: { adminNote: note || request.adminNote },
  });

  let message;
  if (status === "AWAITING_CONFIRMATION") {
    message = `Work on "${request.title}" is done. Please review and confirm to close it, or reopen it if something is missing.`;
  } else if (status !== request.status) {
    message = `Your request "${request.title}" is now ${label(status)}.${note ? ` Note: ${note}` : ""}`;
  } else {
    message = `New update on "${request.title}": ${note}`;
  }
  await prisma.notification.create({
    data: { userId: request.userId, title: "Request update", message },
  });

  res.json({ success: true, request: updated });
});

// Owner-only helper
async function getOwnedRequest(req, res) {
  const request = await prisma.serviceRequest.findUnique({ where: { id: req.params.id } });
  if (!request) { res.status(404).json({ success: false, message: "Request not found" }); return null; }
  if (request.userId !== req.user.id) {
    res.status(403).json({ success: false, message: "Not your request" });
    return null;
  }
  return request;
}

// USER: work se satisfied -> request close (COMPLETED)
const confirmComplete = asyncHandler(async (req, res) => {
  const request = await getOwnedRequest(req, res);
  if (!request) return;
  if (request.status !== "AWAITING_CONFIRMATION") {
    return res.status(400).json({ success: false, message: "Request is not waiting for your confirmation." });
  }
  const updated = await applyChange({
    request, toStatus: "COMPLETED", note: req.body?.note?.trim() || "Confirmed completed by user", actor: req.user,
  });
  await notifyAdmins("Request closed by client", `${req.user.name} confirmed "${request.title}" as completed.`);
  res.json({ success: true, request: updated });
});

// USER: kaam adhura hai -> wapas IN_PROGRESS (reason zaroori)
const reopenRequest = asyncHandler(async (req, res) => {
  const request = await getOwnedRequest(req, res);
  if (!request) return;
  if (request.status !== "AWAITING_CONFIRMATION") {
    return res.status(400).json({ success: false, message: "Only requests awaiting your confirmation can be reopened." });
  }
  const reason = req.body?.reason?.trim();
  if (!reason) return res.status(400).json({ success: false, message: "Please tell us what is still pending." });

  const updated = await applyChange({
    request, toStatus: "IN_PROGRESS", note: `Reopened by user: ${reason}`, actor: req.user,
  });
  await notifyAdmins("Request reopened", `${req.user.name} reopened "${request.title}": ${reason}`);
  res.json({ success: true, request: updated });
});

// USER: apni request cancel (sirf kaam shuru/khatam hone se pehle ya beech mein)
const cancelRequest = asyncHandler(async (req, res) => {
  const request = await getOwnedRequest(req, res);
  if (!request) return;
  if (!["PENDING", "IN_PROGRESS"].includes(request.status)) {
    return res.status(400).json({ success: false, message: "This request can no longer be cancelled." });
  }
  const updated = await applyChange({
    request, toStatus: "CANCELLED", note: req.body?.reason?.trim() || "Cancelled by user", actor: req.user,
  });
  await notifyAdmins("Request cancelled by client", `${req.user.name} cancelled "${request.title}".`);
  res.json({ success: true, request: updated });
});

module.exports = {
  getRequests, getRequestById, createRequest, updateRequestStatus,
  confirmComplete, reopenRequest, cancelRequest,
};
