import { useEffect, useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import api from "../../api/axios";
import EmptyState from "../../components/ui/EmptyState";
import PageLoader from "../../components/common/PageLoader";

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  function load() {
    api.get("/notifications").then((res) => setNotifications(res.data.notifications)).finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function markAllRead() {
    await api.patch("/notifications/read-all");
    load();
  }

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-ink">Notifications</h2>
        {notifications.some((n) => !n.isRead) && (
          <button onClick={markAllRead} className="btn-secondary text-sm">
            <CheckCheck className="h-4 w-4" /> Mark all read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <EmptyState icon={Bell} title="No notifications yet" description="We'll let you know when there's an update on your requests." />
      ) : (
        <div className="space-y-2.5">
          {notifications.map((n) => (
            <div key={n.id} className={`card !p-4 ${!n.isRead ? "border-brand-200 bg-brand-50/40" : ""}`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-ink">{n.title}</p>
                  <p className="mt-1 text-sm text-muted">{n.message}</p>
                </div>
                {!n.isRead && <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-brand-500" />}
              </div>
              <p className="mt-2 text-xs text-muted">{new Date(n.createdAt).toLocaleString()}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
