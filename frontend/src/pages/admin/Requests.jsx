import { useEffect, useState } from "react";
import { ClipboardList } from "lucide-react";
import api from "../../api/axios";
import { useToast } from "../../context/ToastContext";
import Badge from "../../components/ui/Badge";
import Modal from "../../components/ui/Modal";
import EmptyState from "../../components/ui/EmptyState";
import Timeline from "../../components/ui/Timeline";
import PageLoader from "../../components/common/PageLoader";
import { ticketCode } from "../../utils/ticket";
import ExportExcel from "../../components/ui/ExportExcel";
import StarRating, { RATING_LABELS } from "../../components/ui/StarRating";

// Admin sirf yahan tak ja sakta hai. COMPLETED / CANCELLED sirf user karega.
const statuses = ["PENDING", "IN_PROGRESS", "AWAITING_CONFIRMATION"];
const filterOptions = ["ALL", ...statuses, "COMPLETED", "CANCELLED"];

export default function AdminRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("ALL");
  const [active, setActive] = useState(null);
  const [status, setStatus] = useState("");
  const [adminNote, setAdminNote] = useState("");
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  function load() {
    api.get("/requests").then((res) => setRequests(res.data.requests)).finally(() => setLoading(false));
  }
  useEffect(load, []);

  function openRequest(r) {
    setActive(r);
    setStatus(r.status);
    setAdminNote(""); // naya note = naya timeline entry
    api.get(`/requests/${r.id}`).then((res) => setActive(res.data.request));
  }

  async function handleSave() {
    setSaving(true);
    try {
      await api.patch(`/requests/${active.id}`, { status, adminNote });
      showToast("Request updated.", "success");
      setActive(null);
      load();
    } catch (err) {
      showToast(err.response?.data?.message || "Something went wrong.", "error");
    } finally {
      setSaving(false);
    }
  }

  const filtered = filter === "ALL" ? requests : requests.filter((r) => r.status === filter);

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="text-xl font-bold text-ink">Service requests</h2>
        <ExportExcel />
      </div>

      <div className="flex flex-wrap gap-2">
        {filterOptions.map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
              filter === s ? "border-brand-500 bg-brand-500 text-white" : "border-line bg-white text-ink hover:border-brand-500"
            }`}
          >
            {s.replaceAll("_", " ")}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={ClipboardList} title="No requests found" />
      ) : (
        <div className="card !p-0 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-muted">
                <th className="px-6 py-3">Ticket</th>
                <th className="px-6 py-3">Title</th>
                <th className="px-6 py-3">Client</th>
                <th className="px-6 py-3">Service</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Rating</th>
                <th className="px-6 py-3">Submitted</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id} onClick={() => openRequest(r)} className="cursor-pointer border-b border-line last:border-0 hover:bg-section">
                  <td className="px-6 py-3.5 font-mono text-xs font-semibold text-brand-700">{ticketCode(r)}</td>
                  <td className="px-6 py-3.5 font-medium text-ink">{r.title}</td>
                  <td className="px-6 py-3.5 text-muted">{r.user?.name}</td>
                  <td className="px-6 py-3.5 text-muted">{r.service?.title}</td>
                  <td className="px-6 py-3.5"><Badge status={r.status}>{r.status.replaceAll("_", " ")}</Badge></td>
                  <td className="px-6 py-3.5 text-muted">{r.rating ? `${r.rating}/5` : "—"}</td>
                  <td className="px-6 py-3.5 text-muted">{new Date(r.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={!!active} onClose={() => setActive(null)} title={active ? `${ticketCode(active)} · ${active.title}` : ""} wide>
        {active && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><p className="text-xs font-semibold uppercase text-muted">Client</p><p className="mt-1 text-ink">{active.user?.name} ({active.user?.email})</p></div>
              <div><p className="text-xs font-semibold uppercase text-muted">Service</p><p className="mt-1 text-ink">{active.service?.title}</p></div>
              <div><p className="text-xs font-semibold uppercase text-muted">Budget</p><p className="mt-1 text-ink">{active.budget.replaceAll("_", " ")}</p></div>
              <div><p className="text-xs font-semibold uppercase text-muted">Timeline</p><p className="mt-1 text-ink">{active.timeline.replaceAll("_", " ")}</p></div>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase text-muted">Description</p>
              <p className="mt-1.5 whitespace-pre-line text-sm text-ink/85">{active.description}</p>
            </div>
            {active.rating && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                <p className="text-xs font-semibold uppercase text-emerald-700">Client satisfaction</p>
                <div className="mt-1.5 flex items-center gap-3">
                  <StarRating value={active.rating} size="h-4 w-4" />
                  <span className="text-sm text-ink">{RATING_LABELS[active.rating]}</span>
                </div>
                {active.feedback && <p className="mt-1.5 text-sm text-ink/85">{active.feedback}</p>}
              </div>
            )}
            {["COMPLETED", "CANCELLED"].includes(active.status) ? (
              <p className="rounded-xl border border-line bg-section p-3 text-sm text-muted">
                This request was closed by the client ({active.status.toLowerCase()}). No further changes allowed.
              </p>
            ) : (
              <>
                <div>
                  <label className="label">Status</label>
                  <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
                    {statuses.map((s) => <option key={s} value={s}>{s.replaceAll("_", " ")}</option>)}
                  </select>
                  {status === "AWAITING_CONFIRMATION" && (
                    <p className="mt-1.5 text-xs text-muted">The client will be asked to confirm. Only they can close the request.</p>
                  )}
                </div>
                <div>
                  <label className="label">Update / note to client</label>
                  <textarea rows={3} className="input" value={adminNote} onChange={(e) => setAdminNote(e.target.value)} />
                </div>
                <button disabled={saving} onClick={handleSave} className="btn-primary w-full">{saving ? "Saving..." : "Save update"}</button>
              </>
            )}
            <div>
              <p className="mb-3 text-xs font-semibold uppercase text-muted">Timeline</p>
              <Timeline updates={active.updates} />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
