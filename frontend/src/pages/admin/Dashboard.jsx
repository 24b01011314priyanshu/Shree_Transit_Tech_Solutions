import { useEffect, useState } from "react";
import { Users, ClipboardList, Clock, FolderKanban, CheckCircle2, MessageSquare, Newspaper, UserPlus } from "lucide-react";
import api from "../../api/axios";
import PageLoader from "../../components/common/PageLoader";

const cardDefs = [
  { key: "totalUsers", label: "Total users", icon: Users, color: "bg-brand-50 text-brand-600" },
  { key: "newUsers", label: "New users (30d)", icon: UserPlus, color: "bg-indigo-50 text-indigo-600" },
  { key: "totalRequests", label: "Total requests", icon: ClipboardList, color: "bg-sky-50 text-sky-600" },
  { key: "pendingRequests", label: "Pending requests", icon: Clock, color: "bg-amber-50 text-amber-600" },
  { key: "activeProjects", label: "Active projects", icon: FolderKanban, color: "bg-purple-50 text-purple-600" },
  { key: "completedRequests", label: "Completed requests", icon: CheckCircle2, color: "bg-emerald-50 text-emerald-600" },
  { key: "totalMessages", label: "Messages", icon: MessageSquare, color: "bg-rose-50 text-rose-600" },
  { key: "totalBlogs", label: "Blog posts", icon: Newspaper, color: "bg-teal-50 text-teal-600" },
];

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/stats").then((res) => setStats(res.data.stats)).finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;

  const maxCount = Math.max(1, ...(stats?.requestsByStatus?.map((r) => r.count) || [1]));

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-bold text-ink">Admin overview</h2>
        <p className="mt-1 text-sm text-muted">A snapshot of what's happening across NovaTech right now.</p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {cardDefs.map((c) => (
          <div key={c.key} className="card">
            <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${c.color}`}>
              <c.icon className="h-5 w-5" />
            </div>
            <p className="mt-4 text-2xl font-extrabold text-ink">{stats?.[c.key] ?? 0}</p>
            <p className="text-sm text-muted">{c.label}</p>
          </div>
        ))}
      </div>

      <div className="card">
        <h3 className="font-semibold text-ink">Requests by status</h3>
        <div className="mt-6 space-y-4">
          {(stats?.requestsByStatus || []).map((r) => (
            <div key={r.status}>
              <div className="flex justify-between text-sm">
                <span className="font-medium text-ink">{r.status.replace("_", " ")}</span>
                <span className="text-muted">{r.count}</span>
              </div>
              <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-section">
                <div
                  className="h-full rounded-full bg-brand-500 transition-all duration-700"
                  style={{ width: `${(r.count / maxCount) * 100}%` }}
                />
              </div>
            </div>
          ))}
          {(!stats?.requestsByStatus || stats.requestsByStatus.length === 0) && (
            <p className="text-sm text-muted">No requests submitted yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
