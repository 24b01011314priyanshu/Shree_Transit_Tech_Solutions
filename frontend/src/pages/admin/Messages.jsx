import { useEffect, useState } from "react";
import { MessageSquare, Trash2, CheckCircle2, Mail } from "lucide-react";
import api from "../../api/axios";
import { useToast } from "../../context/ToastContext";
import Modal from "../../components/ui/Modal";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import EmptyState from "../../components/ui/EmptyState";
import PageLoader from "../../components/common/PageLoader";

export default function AdminMessages() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState(null);
  const [confirmTarget, setConfirmTarget] = useState(null);
  const { showToast } = useToast();

  function load() {
    api.get("/contact").then((res) => setMessages(res.data.messages)).finally(() => setLoading(false));
  }
  useEffect(load, []);

  async function openMessage(m) {
    setActive(m);
    if (!m.isRead) {
      await api.patch(`/contact/${m.id}`, { isRead: true });
      load();
    }
  }

  async function markResolved(m) {
    await api.patch(`/contact/${m.id}`, { isResolved: !m.isResolved });
    showToast(`Marked as ${!m.isResolved ? "resolved" : "unresolved"}.`, "success");
    setActive(null);
    load();
  }

  async function handleDelete() {
    await api.delete(`/contact/${confirmTarget.id}`);
    showToast("Message deleted.", "success");
    setConfirmTarget(null);
    setActive(null);
    load();
  }

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-ink">Contact messages</h2>

      {messages.length === 0 ? (
        <EmptyState icon={MessageSquare} title="No messages yet" />
      ) : (
        <div className="space-y-2.5">
          {messages.map((m) => (
            <div
              key={m.id}
              onClick={() => openMessage(m)}
              className={`card !p-4 cursor-pointer ${!m.isRead ? "border-brand-200 bg-brand-50/40" : ""}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-ink">{m.subject}</p>
                  <p className="mt-1 text-xs text-muted">{m.name} · {m.email}</p>
                </div>
                <div className="flex items-center gap-2">
                  {m.isResolved && <span className="badge bg-emerald-50 text-emerald-700 border border-emerald-200">Resolved</span>}
                  {!m.isRead && <span className="h-2 w-2 rounded-full bg-brand-500" />}
                </div>
              </div>
              <p className="mt-2 line-clamp-1 text-sm text-muted">{m.message}</p>
              <p className="mt-2 text-xs text-muted">{new Date(m.createdAt).toLocaleString()}</p>
            </div>
          ))}
        </div>
      )}

      <Modal open={!!active} onClose={() => setActive(null)} title={active?.subject}>
        {active && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm text-muted">
              <Mail className="h-4 w-4" /> {active.name} · {active.email} {active.phone && `· ${active.phone}`}
            </div>
            <p className="whitespace-pre-line rounded-xl bg-section p-4 text-sm text-ink">{active.message}</p>
            <div className="flex gap-3">
              <button onClick={() => markResolved(active)} className="btn-secondary flex-1">
                <CheckCircle2 className="h-4 w-4" /> {active.isResolved ? "Mark unresolved" : "Mark resolved"}
              </button>
              <button onClick={() => setConfirmTarget(active)} className="btn bg-rose-600 text-white hover:bg-rose-700">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!confirmTarget}
        title="Delete this message?"
        description="This will permanently remove the message."
        onCancel={() => setConfirmTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
