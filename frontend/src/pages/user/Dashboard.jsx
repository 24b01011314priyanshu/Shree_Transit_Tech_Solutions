import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ClipboardList, Clock, CheckCircle2, PlusCircle, ArrowRight } from "lucide-react";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import Badge from "../../components/ui/Badge";
import EmptyState from "../../components/ui/EmptyState";
import PageLoader from "../../components/common/PageLoader";

export default function Dashboard() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/requests").then((res) => setRequests(res.data.requests)).finally(() => setLoading(false));
  }, []);

  const stats = {
    total: requests.length,
    active: requests.filter((r) => ["PENDING", "IN_PROGRESS", "AWAITING_CONFIRMATION"].includes(r.status)).length,
    completed: requests.filter((r) => r.status === "COMPLETED").length,
  };

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-ink">Welcome back, {user?.name?.split(" ")[0]} 👋</h2>
          <p className="mt-1 text-sm text-muted">Here's what's happening with your projects.</p>
        </div>
        <Link to="/dashboard/requests/new" className="btn-primary">
          <PlusCircle className="h-4 w-4" /> New request
        </Link>
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        {[
          { label: "Total requests", value: stats.total, icon: ClipboardList, color: "bg-brand-50 text-brand-600" },
          { label: "Active", value: stats.active, icon: Clock, color: "bg-amber-50 text-amber-600" },
          { label: "Completed", value: stats.completed, icon: CheckCircle2, color: "bg-emerald-50 text-emerald-600" },
        ].map((s) => (
          <div key={s.label} className="card">
            <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${s.color}`}>
              <s.icon className="h-5 w-5" />
            </div>
            <p className="mt-4 text-2xl font-extrabold text-ink">{s.value}</p>
            <p className="text-sm text-muted">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="card !p-0">
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <h3 className="font-semibold text-ink">Recent requests</h3>
          <Link to="/dashboard/requests" className="flex items-center gap-1 text-sm font-medium text-brand-600 hover:underline">
            View all <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        {requests.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={ClipboardList}
              title="You're all caught up"
              description="No service requests yet. Submit one to get started."
              action={<Link to="/dashboard/requests/new" className="btn-primary">New request</Link>}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-muted">
                  <th className="px-6 py-3">Title</th>
                  <th className="px-6 py-3">Service</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Submitted</th>
                </tr>
              </thead>
              <tbody>
                {requests.slice(0, 5).map((r) => (
                  <tr key={r.id} className="border-b border-line last:border-0 hover:bg-section">
                    <td className="px-6 py-3.5">
                      <Link to={`/dashboard/requests/${r.id}`} className="font-medium text-ink hover:text-brand-600">
                        {r.title}
                      </Link>
                    </td>
                    <td className="px-6 py-3.5 text-muted">{r.service?.title}</td>
                    <td className="px-6 py-3.5"><Badge status={r.status}>{r.status.replace("_", " ")}</Badge></td>
                    <td className="px-6 py-3.5 text-muted">{new Date(r.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
