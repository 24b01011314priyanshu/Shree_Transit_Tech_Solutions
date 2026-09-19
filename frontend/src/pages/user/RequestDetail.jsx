import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import api from "../../api/axios";
import Badge from "../../components/ui/Badge";
import PageLoader from "../../components/common/PageLoader";

export default function RequestDetail() {
  const { id } = useParams();
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/requests/${id}`).then((res) => setRequest(res.data.request)).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <PageLoader />;
  if (!request) return <p className="text-muted">Request not found.</p>;

  return (
    <div className="mx-auto max-w-2xl">
      <Link to="/dashboard/requests" className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-brand-600">
        <ArrowLeft className="h-4 w-4" /> Back to requests
      </Link>

      <div className="card space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-ink">{request.title}</h2>
            <p className="mt-1 text-sm text-muted">{request.service?.title}</p>
          </div>
          <Badge status={request.status}>{request.status.replace("_", " ")}</Badge>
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

        {request.adminNote && (
          <div className="rounded-xl border border-brand-100 bg-brand-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-brand-700">Note from NovaTech</p>
            <p className="mt-1.5 text-sm text-ink">{request.adminNote}</p>
          </div>
        )}
      </div>
    </div>
  );
}
