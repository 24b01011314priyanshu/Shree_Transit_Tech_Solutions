import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Download, RotateCcw } from "lucide-react";
import api from "../../api/axios";
import { useToast } from "../../context/ToastContext";
import Badge from "../../components/ui/Badge";
import Modal from "../../components/ui/Modal";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import Timeline from "../../components/ui/Timeline";
import StarRating, { RATING_LABELS } from "../../components/ui/StarRating";
import PageLoader from "../../components/common/PageLoader";
import { ticketCode, fmtDate, downloadTicketExcel, downloadErrorMessage } from "../../utils/ticket";

export default function RequestDetail() {
  const { id } = useParams();
  const { showToast } = useToast();
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [reopenOpen, setReopenOpen] = useState(false);
  const [closeOpen, setCloseOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState("");

  function load() {
    return api.get(`/requests/${id}`).then((res) => setRequest(res.data.request));
  }
  useEffect(() => {
    load().finally(() => setLoading(false));
  }, [id]);

  async function act(action, body, successMsg) {
    setBusy(true);
    try {
      await api.post(`/requests/${id}/${action}`, body);
      showToast(successMsg, "success");
      setCancelOpen(false);
      setReopenOpen(false);
      setCloseOpen(false);
      setReason("");
      setRating(0);
      setFeedback("");
      await load();
    } catch (err) {
      showToast(err.response?.data?.message || "Something went wrong.", "error");
    } finally {
      setBusy(false);
    }
  }

  async function handleDownload() {
    setBusy(true);
    try {
      await downloadTicketExcel(api, request);
    } catch (err) {
      showToast(await downloadErrorMessage(err), "error");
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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to="/dashboard/requests" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-brand-600">
          <ArrowLeft className="h-4 w-4" /> Back to requests
        </Link>
        <button disabled={busy} onClick={handleDownload} className="btn-secondary">
          <Download className="h-4 w-4" /> Download this ticket (Excel)
        </button>
      </div>

      {awaiting && (
        <div className="card border-violet-200 bg-violet-50">
          <p className="font-semibold text-violet-800">Our team has finished the work. Your confirmation is needed.</p>
          <p className="mt-1 text-sm text-violet-900/80">
            This ticket stays open until you confirm. Tell us how satisfied you are, or reopen it if something is missing.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button disabled={busy} onClick={() => setCloseOpen(true)} className="btn-primary">
              <CheckCircle2 className="h-4 w-4" /> Confirm &amp; rate
            </button>
            <button disabled={busy} onClick={() => setReopenOpen(true)} className="btn-secondary">
              <RotateCcw className="h-4 w-4" /> Not satisfied — reopen
            </button>
          </div>
        </div>
      )}

      <div className="card space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-semibold text-brand-700">Ticket {ticketCode(request)}</p>
            <h2 className="mt-1 text-xl font-bold text-ink">{request.title}</h2>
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
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">Ticket generated</p>
            <p className="mt-1 text-ink">{new Date(request.createdAt).toLocaleString()}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">Last updated</p>
            <p className="mt-1 text-ink">{new Date(request.updatedAt).toLocaleString()}</p>
          </div>
        </div>

        {request.rating && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">Your feedback</p>
            <div className="mt-2 flex items-center gap-3">
              <StarRating value={request.rating} size="h-5 w-5" />
              <span className="text-sm text-ink">{RATING_LABELS[request.rating]}</span>
            </div>
            {request.feedback && <p className="mt-2 text-sm text-ink/85">{request.feedback}</p>}
          </div>
        )}

        <p className="text-xs text-muted">
          {request.expiresAt
            ? `This ticket and its history are kept until ${fmtDate(request.expiresAt)}. `
            : "This ticket and its history are saved. "}
          You can download the full history as Excel from "My requests".
        </p>

        {canCancel && (
          <div className="border-t border-line pt-4">
            <button disabled={busy} onClick={() => setCancelOpen(true)} className="text-sm font-medium text-rose-600 hover:underline">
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
        open={cancelOpen}
        title="Cancel this request?"
        description="Our team will be notified and work on this request will stop."
        confirmLabel="Yes, cancel"
        onCancel={() => setCancelOpen(false)}
        onConfirm={() => act("cancel", {}, "Request cancelled.")}
      />

      <Modal open={closeOpen} onClose={() => setCloseOpen(false)} title="Close this ticket">
        <div className="space-y-4">
          <div>
            <p className="text-sm font-medium text-ink">How satisfied are you with the work?</p>
            <div className="mt-2 flex items-center gap-3">
              <StarRating value={rating} onChange={setRating} />
              <span className="text-sm text-muted">{RATING_LABELS[rating]}</span>
            </div>
          </div>
          <textarea
            rows={3}
            className="input"
            placeholder="Any comments? (optional)"
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
          />
          <p className="text-xs text-muted">Closing marks the ticket COMPLETED. This cannot be undone.</p>
          <button
            disabled={busy || !rating}
            onClick={() => act("confirm", { rating, feedback }, "Ticket closed. Thank you for your feedback!")}
            className="btn-primary w-full"
          >
            {busy ? "Closing..." : "Close ticket"}
          </button>
        </div>
      </Modal>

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
