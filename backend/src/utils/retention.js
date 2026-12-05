const prisma = require("../config/db");

const RETENTION_DAYS = Number(process.env.RETENTION_DAYS) || 365;
const DAY_MS = 24 * 60 * 60 * 1000;

// Ticket kab tak rakhi jayegi (creation date + RETENTION_DAYS)
const expiryOf = (createdAt) => new Date(new Date(createdAt).getTime() + RETENTION_DAYS * DAY_MS);

// Sirf BAND (COMPLETED / CANCELLED) tickets delete hoti hain. Open tickets kabhi auto-delete nahi hoti.
// Timeline entries (RequestUpdate) cascade se saath mein delete ho jaati hain.
async function purgeExpiredTickets() {
  const cutoff = new Date(Date.now() - RETENTION_DAYS * DAY_MS);
  const { count } = await prisma.serviceRequest.deleteMany({
    where: { status: { in: ["COMPLETED", "CANCELLED"] }, createdAt: { lt: cutoff } },
  });
  if (count) console.log(`[retention] deleted ${count} expired closed ticket(s)`);
  return count;
}

function startRetentionJob() {
  if (process.env.RETENTION_CLEANUP === "false") {
    console.log("[retention] automatic cleanup is OFF");
    return;
  }
  const run = () => purgeExpiredTickets().catch((e) => console.error("[retention] cleanup failed:", e.message));
  run();
  setInterval(run, DAY_MS).unref();
}

module.exports = { RETENTION_DAYS, expiryOf, purgeExpiredTickets, startRetentionJob };
