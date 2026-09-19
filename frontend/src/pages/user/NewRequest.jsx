import { useEffect, useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { ArrowLeft, Send } from "lucide-react";
import api from "../../api/axios";
import { useToast } from "../../context/ToastContext";
import PageLoader from "../../components/common/PageLoader";

const budgets = [
  { value: "UNDER_5K", label: "Under $5,000" },
  { value: "FROM_5K_15K", label: "$5,000 – $15,000" },
  { value: "FROM_15K_50K", label: "$15,000 – $50,000" },
  { value: "OVER_50K", label: "Over $50,000" },
];

const timelines = [
  { value: "LESS_THAN_1_MONTH", label: "Less than 1 month" },
  { value: "ONE_TO_3_MONTHS", label: "1 – 3 months" },
  { value: "THREE_TO_6_MONTHS", label: "3 – 6 months" },
  { value: "FLEXIBLE", label: "Flexible" },
];

export default function NewRequest() {
  const [params] = useSearchParams();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    serviceId: params.get("service") || "",
    title: "",
    description: "",
    budget: "",
    timeline: "",
  });
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    api.get("/services").then((res) => {
      setServices(res.data.services);
      if (!form.serviceId && res.data.services.length) {
        setForm((f) => ({ ...f, serviceId: res.data.services[0].id }));
      }
    }).finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.post("/requests", form);
      showToast("Request submitted successfully.", "success");
      navigate(`/dashboard/requests/${res.data.request.id}`);
    } catch (err) {
      showToast(err.response?.data?.message || "Something went wrong.", "error");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <PageLoader />;

  return (
    <div className="mx-auto max-w-2xl">
      <Link to="/dashboard/requests" className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-brand-600">
        <ArrowLeft className="h-4 w-4" /> Back to requests
      </Link>
      <h2 className="text-xl font-bold text-ink">Submit a new request</h2>
      <p className="mt-1 text-sm text-muted">Tell us about your project and we'll follow up with next steps.</p>

      <form onSubmit={handleSubmit} className="card mt-6 space-y-5">
        <div>
          <label className="label">Service</label>
          <select required className="input" value={form.serviceId} onChange={(e) => setForm({ ...form, serviceId: e.target.value })}>
            {services.map((s) => (
              <option key={s.id} value={s.id}>{s.title}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Project title</label>
          <input required className="input" placeholder="e.g. Customer portal redesign" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        </div>
        <div>
          <label className="label">Description</label>
          <textarea required rows={5} className="input" placeholder="Describe what you're looking to build..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Budget range</label>
            <select required className="input" value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })}>
              <option value="" disabled>Select a range</option>
              {budgets.map((b) => <option key={b.value} value={b.value}>{b.label}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Expected timeline</label>
            <select required className="input" value={form.timeline} onChange={(e) => setForm({ ...form, timeline: e.target.value })}>
              <option value="" disabled>Select a timeline</option>
              {timelines.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </div>
        </div>
        <button disabled={submitting} className="btn-primary w-full">
          {submitting ? "Submitting..." : "Submit request"} <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
