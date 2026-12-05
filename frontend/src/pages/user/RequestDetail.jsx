import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, RotateCcw } from "lucide-react";
import api from "../../api/axios";
import { useToast } from "../../context/ToastContext";
import Badge from "../../components/ui/Badge";
import Modal from "../../components/ui/Modal";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import Timeline from "../../components/ui/Timeline";
import PageLoader from "../../components/common/PageLoader";

export default function RequestDetail() {
  const { id } = useParams();
  const { showToast } = useToast();
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [dialog, setDialog] = useState(null); // "confirm" | "cancel"
  const [reopenOpen, setReopenOpen] = useState(false);
  const [reason, setReason] = useState("");

  function load() {
    return api.get(`/requests/${id}`).then((res) => setRequest(res.data.request));
  }
  useEffect(() => {
    load().finally(() => setLoading(false));
  }, [id]);

  async function act(action, body = {}, successMsg) {
    setBusy(true);
    try {
      await api.post(`/requests/${id}/${action}`, body);
      showToast(successMsg, "success");
      setDialog(null);
      setReopenOpen(false);
      setReason("");
      await load();
    } catch (err) {
      showToast(err.response?.data?.message || "Something went wrong.", "error");
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <PageLoader />;
  if (!request) return <p className="text-muted">Request not found.</p>;

  const awaiting = request.status === "AWAITING_CONFIRMATION";
  const canCancel = ["PENDING", "IN_PROGRESS"].includes(request.status);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link to="/dashboard/requests" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-brand-600">
        <ArrowLeft className="h-4 w-4" /> Back to requests
      </Link>

      {awaiting && (
        <div className="card border-violet-200 bg-violet-50">
          <p className="font-semibold text-violet-800">Our team has finished the work. Your confirmation is needed.</p>
          <p className="mt-1 text-sm text-violet-900/80">
            This request stays open until you confirm. If something is missing, reopen it and tell us what is pending.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button disabled={busy} onClick={() => setDialog("confirm")} className="btn-primary">
              <CheckCircle2 className="h-4 w-4" /> Confirm &amp; close
            </button>
            <button disabled={busy} onClick={() => setReopenOpen(true)} className="btn-secondary">
              <RotateCcw className="h-4 w-4" /> Reopen — something is pending
            </button>
          </div>
        </div>
      )}

      <div className="card space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-ink">{request.title}</h2>
            <p className="mt-1 text-sm text-muted">{request.service?.title}</p>
          </div>
          <Badge status={request.status}>{request.status.replaceAll("_", " ")}</Badge>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Description</p>
          <p className="mt-2 whitespace-pre-line text-sm text-ink/85">{request.description}</p>
        </div>

        <div className="grid grid-cols-2 gap-4 border-t border-line pt-5 text-sm">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">Budget</p>
            <p className="mt-1 text-ink">{request.budget.replaceAll("_", " ")}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">Timeline</p>
            <p className="mt-1 text-ink">{request.timeline.replaceAll("_", " ")}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">Submitted</p>
            <p className="mt-1 text-ink">{new Date(request.createdAt).toLocaleString()}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">Last updated</p>
            <p className="mt-1 text-ink">{new Date(request.updatedAt).toLocaleString()}</p>
          </div>
        </div>

        {canCancel && (
          <div className="border-t border-line pt-4">
            <button disabled={busy} onClick={() => setDialog("cancel")} className="text-sm font-medium text-rose-600 hover:underline">
              Cancel this request
            </button>
          </div>
        )}
      </div>

      <div className="card">
        <h3 className="mb-4 text-base font-semibold text-ink">Progress timeline</h3>
        <Timeline updates={request.updates} />
      </div>

      <ConfirmDialog
        open={dialog === "confirm"}
        title="Close this request?"
        description="You are confirming the work is complete. The request will be marked COMPLETED."
        confirmLabel="Yes, close it"
        onCancel={() => setDialog(null)}
        onConfirm={() => act("confirm", {}, "Request closed. Thank you!")}
      />
      <ConfirmDialog
        open={dialog === "cancel"}
        title="Cancel this request?"
        description="Our team will be notified and work on this request will stop."
        confirmLabel="Yes, cancel"
        onCancel={() => setDialog(null)}
        onConfirm={() => act("cancel", {}, "Request cancelled.")}
      />

      <Modal open={reopenOpen} onClose={() => setReopenOpen(false)} title="What is still pending?">
        <div className="space-y-4">
          <textarea
            rows={4}
            className="input"
            placeholder="Tell us what is missing or not working..."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
          <button
            disabled={busy || !reason.trim()}
            onClick={() => act("reopen", { reason }, "Request reopened.")}
            className="btn-primary w-full"
          >
            {busy ? "Sending..." : "Reopen request"}
          </button>
        </div>
      </Modal>
    </div>
  );
}
