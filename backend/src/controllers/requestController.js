const ExcelJS = require("exceljs");
const prisma = require("../config/db");
const asyncHandler = require("../utils/asyncHandler");
const { expiryOf } = require("../utils/retention");

// Admin sirf in statuses tak ja sakta hai. COMPLETED / CANCELLED sirf USER ki consent se.
const ADMIN_ALLOWED = ["PENDING", "IN_PROGRESS", "AWAITING_CONFIRMATION"];
const CLOSED = ["COMPLETED", "CANCELLED"];

const tk = (r) => `TKT-${String(r.ticketNo).padStart(4, "0")}`;
const label = (s) => s.replaceAll("_", " ").toLowerCase();
const withExpiry = (r) => ({ ...r, expiresAt: expiryOf(r.createdAt) });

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
  res.json({ success: true, requests: requests.map(withExpiry) });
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
  res.json({ success: true, request: withExpiry(request) });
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
          note: "Ticket generated — request submitted",
          actorRole: req.user.role,
          actorName: req.user.name,
        },
      },
    },
  });

  await prisma.notification.create({
    data: {
      userId: req.user.id,
      title: `Ticket ${tk(request)} created`,
      message: `Your request ${tk(request)} "${title}" has been received and is pending review.`,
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
    message = `Work on ${tk(request)} "${request.title}" is done. Please review, confirm and rate to close it, or reopen it if something is missing.`;
  } else if (status !== request.status) {
    message = `Your request ${tk(request)} "${request.title}" is now ${label(status)}.${note ? ` Note: ${note}` : ""}`;
  } else {
    message = `New update on ${tk(request)} "${request.title}": ${note}`;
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

// USER: satisfied -> rating dekar request close (COMPLETED)
const confirmComplete = asyncHandler(async (req, res) => {
  const request = await getOwnedRequest(req, res);
  if (!request) return;
  if (request.status !== "AWAITING_CONFIRMATION") {
    return res.status(400).json({ success: false, message: "Request is not waiting for your confirmation." });
  }
  const rating = Number(req.body?.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ success: false, message: "Please rate your satisfaction from 1 to 5." });
  }
  const feedback = req.body?.feedback?.trim() || null;

  const updated = await applyChange({
    request,
    toStatus: "COMPLETED",
    note: `Closed by user. Satisfaction: ${rating}/5${feedback ? ` — "${feedback}"` : ""}`,
    actor: req.user,
    extraData: { rating, feedback, closedAt: new Date() },
  });
  await notifyAdmins(
    "Request closed by client",
    `${req.user.name} closed ${tk(request)} "${request.title}" with a rating of ${rating}/5.`
  );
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
  await notifyAdmins("Request reopened", `${req.user.name} reopened ${tk(request)} "${request.title}": ${reason}`);
  res.json({ success: true, request: updated });
});

// USER: apni request cancel
const cancelRequest = asyncHandler(async (req, res) => {
  const request = await getOwnedRequest(req, res);
  if (!request) return;
  if (!["PENDING", "IN_PROGRESS"].includes(request.status)) {
    return res.status(400).json({ success: false, message: "This request can no longer be cancelled." });
  }
  const updated = await applyChange({
    request, toStatus: "CANCELLED", note: req.body?.reason?.trim() || "Cancelled by user", actor: req.user,
    extraData: { closedAt: new Date() },
  });
  await notifyAdmins("Request cancelled by client", `${req.user.name} cancelled ${tk(request)} "${request.title}".`);
  res.json({ success: true, request: updated });
});

// ---------- Excel export ----------
const IST = { timeZone: "Asia/Kolkata", day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: true };
const fmt = (d) => (d ? new Date(d).toLocaleString("en-IN", IST) : "");
const who = (role) => (role === "ADMIN" ? "Service provider" : "User");
const pretty = (s) => (s ? s.replaceAll("_", " ") : "");

function styleHeader(row) {
  row.font = { bold: true, color: { argb: "FFFFFFFF" } };
  row.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF2563EB" } };
}

// Excel banata hai: (optional) "Summary" sheet + HAR TICKET ka apna alag sheet (TKT-0001, ...)
function buildWorkbook(requests, isAdmin, { summary = true } = {}) {
  const wb = new ExcelJS.Workbook();
  wb.creator = "NovaTech";
  wb.created = new Date();

  // ---- Sheet 1: Summary (har ticket ki ek line) ----
  const ws = summary ? wb.addWorksheet("Summary") : null;
  const cols = [
    { header: "Ticket No", key: "ticket", width: 12 },
    { header: "Title", key: "title", width: 32 },
    { header: "Service", key: "service", width: 22 },
  ];
  if (isAdmin) cols.push({ header: "Client", key: "client", width: 22 });
  cols.push(
    { header: "Current status", key: "status", width: 22 },
    { header: "Ticket generated on", key: "created", width: 22 },
    { header: "Closed on", key: "closed", width: 22 },
    { header: "Satisfaction (1-5)", key: "rating", width: 18 }
  );
  if (ws) {
    ws.columns = cols;
    styleHeader(ws.getRow(1));
    ws.views = [{ state: "frozen", ySplit: 1 }];
  }

  // ---- Har ticket ka alag sheet ----
  for (const r of requests) {
    const code = tk(r);
    if (ws) {
      const row = ws.addRow({
        ticket: { text: code, hyperlink: `#'${code}'!A1` }, // click karke us ticket ke sheet par jao
        title: r.title,
        service: r.service?.title || "",
        client: r.user?.name,
        status: pretty(r.status),
        created: fmt(r.createdAt),
        closed: fmt(r.closedAt),
        rating: r.rating ?? "",
      });
      row.getCell(1).font = { color: { argb: "FF2563EB" }, underline: true };
    }

    const sh = wb.addWorksheet(code);
    sh.getColumn(1).width = 24;
    sh.getColumn(2).width = 20;
    sh.getColumn(3).width = 22;
    sh.getColumn(4).width = 32;
    sh.getColumn(5).width = 60;

    // Upar ticket ki details
    const info = [
      ["Ticket", code],
      ["Title", r.title],
      ["Service", r.service?.title || ""],
    ];
    if (isAdmin) info.push(["Client", `${r.user?.name || ""} (${r.user?.email || ""})`]);
    info.push(
      ["Current status", pretty(r.status)],
      ["Ticket generated on", fmt(r.createdAt)],
      ["Last updated", fmt(r.updatedAt)],
      ["Closed on", fmt(r.closedAt)],
      ["Satisfaction (1-5)", r.rating ?? ""],
      ["User feedback", r.feedback || ""]
    );
    for (const [label, value] of info) {
      const ir = sh.addRow([label, value]);
      ir.getCell(1).font = { bold: true };
      sh.mergeCells(ir.number, 2, ir.number, 5);
      ir.getCell(2).alignment = { horizontal: "left", wrapText: true };
    }
    sh.getRow(1).getCell(2).font = { bold: true, size: 14 };

    sh.addRow([]);

    // Neeche activity log (user + service provider dono ki taraf se)
    const head = sh.addRow(["Date & time", "Updated by", "Person name", "Status", "Update / note"]);
    styleHeader(head);

    // Purani tickets (timeline feature se pehle ki) ke liye kam se kam "generated" entry
    const entries = r.updates.length
      ? r.updates
      : [{ createdAt: r.createdAt, actorRole: "USER", actorName: r.user?.name || "", fromStatus: null, toStatus: "PENDING", note: "Ticket generated — request submitted" }];

    for (const u of entries) {
      const statusText = u.fromStatus && u.fromStatus !== u.toStatus
        ? `${pretty(u.fromStatus)} → ${pretty(u.toStatus)}`
        : pretty(u.toStatus);
      const er = sh.addRow([fmt(u.createdAt), who(u.actorRole), u.actorName, statusText, u.note || ""]);
      er.alignment = { vertical: "top", wrapText: true };
    }
  }

  return wb;
}

async function sendWorkbook(res, wb, filename) {
  res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
  await wb.xlsx.write(res);
  res.end();
}

const ticketInclude = {
  service: { select: { title: true } },
  user: { select: { name: true, email: true } },
  updates: { orderBy: { createdAt: "asc" } },
};

// USER: sirf APNI tickets, ADMIN: sabki. Optional ?from=YYYY-MM-DD&to=YYYY-MM-DD
const exportRequests = asyncHandler(async (req, res) => {
  const isAdmin = req.user.role === "ADMIN";
  const where = isAdmin ? {} : { userId: req.user.id };

  const { from, to } = req.query;
  if (from || to) {
    where.createdAt = {};
    if (from) {
      const d = new Date(from);
      if (isNaN(d)) return res.status(400).json({ success: false, message: "Invalid 'from' date" });
      where.createdAt.gte = d;
    }
    if (to) {
      const d = new Date(to);
      if (isNaN(d)) return res.status(400).json({ success: false, message: "Invalid 'to' date" });
      d.setHours(23, 59, 59, 999);
      where.createdAt.lte = d;
    }
  }

  const requests = await prisma.serviceRequest.findMany({ where, orderBy: { ticketNo: "asc" }, include: ticketInclude });
  const wb = buildWorkbook(requests, isAdmin);
  await sendWorkbook(res, wb, `tickets-${new Date().toISOString().slice(0, 10)}.xlsx`);
});

// USER: apni EK ticket ka Excel (ADMIN: kisi bhi ek ticket ka)
const exportOneRequest = asyncHandler(async (req, res) => {
  const isAdmin = req.user.role === "ADMIN";
  const request = await prisma.serviceRequest.findUnique({ where: { id: req.params.id }, include: ticketInclude });
  if (!request) return res.status(404).json({ success: false, message: "Request not found" });
  if (!isAdmin && request.userId !== req.user.id) {
    return res.status(403).json({ success: false, message: "Not authorized to download this ticket" });
  }
  const wb = buildWorkbook([request], isAdmin, { summary: false });
  await sendWorkbook(res, wb, `${tk(request)}.xlsx`);
});

module.exports = {
  getRequests, getRequestById, createRequest, updateRequestStatus,
  confirmComplete, reopenRequest, cancelRequest, exportRequests, exportOneRequest,
};
