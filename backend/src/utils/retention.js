const prisma = require("../config/db");

// RETENTION_DAYS set NAHI hai (ya 0/galat hai) -> tickets KABHI auto-delete nahi hongi.
// Jab tum RETENTION_DAYS=<din> set karoge, tabhi band tickets itne din baad delete hongi.
const parsed = Number(process.env.RETENTION_DAYS);
const RETENTION_DAYS = Number.isFinite(parsed) && parsed > 0 ? parsed : null;
const DAY_MS = 24 * 60 * 60 * 1000;

// Ticket kab tak rakhi jayegi (creation date + RETENTION_DAYS). Limit nahi to null.
const expiryOf = (createdAt) =>
  RETENTION_DAYS ? new Date(new Date(createdAt).getTime() + RETENTION_DAYS * DAY_MS) : null;

// Sirf BAND (COMPLETED / CANCELLED) tickets delete hoti hain. Open tickets kabhi auto-delete nahi hoti.
// Timeline entries (RequestUpdate) cascade se saath mein delete ho jaati hain.
async function purgeExpiredTickets() {
  if (!RETENTION_DAYS) return 0;
  const cutoff = new Date(Date.now() - RETENTION_DAYS * DAY_MS);
  const { count } = await prisma.serviceRequest.deleteMany({
    where: { status: { in: ["COMPLETED", "CANCELLED"] }, createdAt: { lt: cutoff } },
  });
  if (count) console.log(`[retention] deleted ${count} expired closed ticket(s)`);
  return count;
}

function startRetentionJob() {
  if (!RETENTION_DAYS || process.env.RETENTION_CLEANUP === "false") {
    console.log("[retention] automatic cleanup is OFF - tickets are kept");
    return;
  }
  console.log(`[retention] closed tickets are deleted ${RETENTION_DAYS} days after creation`);
  const run = () => purgeExpiredTickets().catch((e) => console.error("[retention] cleanup failed:", e.message));
  run();
  setInterval(run, DAY_MS).unref();
}

module.exports = { RETENTION_DAYS, expiryOf, purgeExpiredTickets, startRetentionJob };
