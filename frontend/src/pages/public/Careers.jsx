import { useEffect, useState } from "react";
import { Briefcase, MapPin, Clock, ArrowRight } from "lucide-react";
import api from "../../api/axios";
import PageHeader from "./PageHeader";
import Reveal from "../../components/common/Reveal";
import PageLoader from "../../components/common/PageLoader";
import EmptyState from "../../components/ui/EmptyState";
import Modal from "../../components/ui/Modal";
import { useToast } from "../../context/ToastContext";

const initialApp = { name: "", email: "", phone: "", coverLetter: "" };

export default function Careers() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeJob, setActiveJob] = useState(null);
  const [form, setForm] = useState(initialApp);
  const [submitting, setSubmitting] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    api.get("/jobs").then((res) => setJobs(res.data.jobs)).finally(() => setLoading(false));
  }, []);

  async function handleApply(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post(`/jobs/${activeJob.id}/apply`, form);
      showToast("Application submitted. We'll be in touch!", "success");
      setActiveJob(null);
      setForm(initialApp);
    } catch (err) {
      showToast(err.response?.data?.message || "Something went wrong.", "error");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <PageHeader eyebrow="Careers" title="Join a team that ships" description="We're a small, senior team — every hire meaningfully raises the bar." />
      <section className="section-y">
        <div className="container-x max-w-3xl">
          {loading ? (
            <PageLoader />
          ) : jobs.length === 0 ? (
            <EmptyState icon={Briefcase} title="No open roles right now" description="Check back soon, or reach out via the contact page." />
          ) : (
            <div className="space-y-4">
              {jobs.map((j, i) => (
                <Reveal key={j.id} delay={i * 0.05} className="card flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <h3 className="text-lg font-semibold text-ink">{j.title}</h3>
                    <div className="mt-2 flex flex-wrap gap-4 text-sm text-muted">
                      <span className="flex items-center gap-1.5"><Briefcase className="h-4 w-4" /> {j.department}</span>
                      <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4" /> {j.location}</span>
                      <span className="flex items-center gap-1.5"><Clock className="h-4 w-4" /> {j.type}</span>
                    </div>
                    <p className="mt-3 text-sm text-muted">{j.description}</p>
                  </div>
                  <button onClick={() => setActiveJob(j)} className="btn-primary shrink-0">
                    Apply now <ArrowRight className="h-4 w-4" />
                  </button>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      <Modal open={!!activeJob} onClose={() => setActiveJob(null)} title={`Apply — ${activeJob?.title || ""}`}>
        <form onSubmit={handleApply} className="space-y-4">
          <div>
            <label className="label">Full name</label>
            <input type="tel" autoComplete="off" className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div>
            <label className="label">Email</label>
            <input type="email" required className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div>
            <label className="label">Phone (optional)</label>
            <input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div>
            <label className="label">Cover letter</label>
            <textarea rows={4} className="input" value={form.coverLetter} onChange={(e) => setForm({ ...form, coverLetter: e.target.value })} placeholder="Tell us why you'd be a good fit..." />
          </div>
          <p className="text-xs text-muted">
            Resume upload will use AWS S3 once configured; for local development this field is omitted.
          </p>
          <button disabled={submitting} className="btn-primary w-full">
            {submitting ? "Submitting..." : "Submit application"}
          </button>
        </form>
      </Modal>
    </div>
  );
}
