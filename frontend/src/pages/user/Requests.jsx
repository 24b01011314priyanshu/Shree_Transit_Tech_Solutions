import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ClipboardList, PlusCircle } from "lucide-react";
import api from "../../api/axios";
import Badge from "../../components/ui/Badge";
import EmptyState from "../../components/ui/EmptyState";
import PageLoader from "../../components/common/PageLoader";
import { ticketCode } from "../../utils/ticket";
import ExportExcel from "../../components/ui/ExportExcel";

const statuses = ["ALL", "PENDING", "IN_PROGRESS", "AWAITING_CONFIRMATION", "COMPLETED", "CANCELLED"];

export default function Requests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("ALL");

  useEffect(() => {
    api.get("/requests").then((res) => setRequests(res.data.requests)).finally(() => setLoading(false));
  }, []);

  const filtered = filter === "ALL" ? requests : requests.filter((r) => r.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-bold text-ink">My requests</h2>
        <div className="flex flex-wrap items-end gap-3">
          <ExportExcel />
          <Link to="/dashboard/requests/new" className="btn-primary">
            <PlusCircle className="h-4 w-4" /> New request
          </Link>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {statuses.map((s) => (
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

      {loading ? (
        <PageLoader />
      ) : filtered.length === 0 ? (
        <EmptyState icon={ClipboardList} title="No requests here" description="Try a different filter or submit a new request." />
      ) : (
        <div className="card !p-0 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-muted">
                <th className="px-6 py-3">Ticket</th>
                <th className="px-6 py-3">Title</th>
                <th className="px-6 py-3">Service</th>
                <th className="px-6 py-3">Budget</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Submitted</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id} className="border-b border-line last:border-0 hover:bg-section">
                  <td className="px-6 py-3.5 font-mono text-xs font-semibold text-brand-700">{ticketCode(r)}</td>
                  <td className="px-6 py-3.5">
                    <Link to={`/dashboard/requests/${r.id}`} className="font-medium text-ink hover:text-brand-600">
                      {r.title}
                    </Link>
                  </td>
                  <td className="px-6 py-3.5 text-muted">{r.service?.title}</td>
                  <td className="px-6 py-3.5 text-muted">{r.budget.replaceAll("_", " ")}</td>
                  <td className="px-6 py-3.5"><Badge status={r.status}>{r.status.replaceAll("_", " ")}</Badge>
                    {r.status === "AWAITING_CONFIRMATION" && <span className="ml-2 text-xs font-semibold text-violet-700">Action needed</span>}</td>
                  <td className="px-6 py-3.5 text-muted">{new Date(r.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
