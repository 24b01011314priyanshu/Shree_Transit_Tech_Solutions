const styles = {
  PENDING: "bg-amber-50 text-amber-700 border border-amber-200",
  IN_PROGRESS: "bg-blue-50 text-blue-700 border border-blue-200",
  AWAITING_CONFIRMATION: "bg-violet-50 text-violet-700 border border-violet-200",
  COMPLETED: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  CANCELLED: "bg-rose-50 text-rose-700 border border-rose-200",
  default: "bg-section text-muted border border-line",
};

export default function Badge({ children, status }) {
  const cls = styles[status] || styles.default;
  return <span className={`badge ${cls}`}>{children}</span>;
}
