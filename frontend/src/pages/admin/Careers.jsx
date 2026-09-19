import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Briefcase, Power } from "lucide-react";
import api from "../../api/axios";
import { useToast } from "../../context/ToastContext";
import Modal from "../../components/ui/Modal";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import EmptyState from "../../components/ui/EmptyState";
import PageLoader from "../../components/common/PageLoader";

const emptyForm = { title: "", department: "", location: "", type: "Full-time", description: "" };

export default function AdminCareers() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  function load() {
    api.get("/jobs").then((res) => setJobs(res.data.jobs)).finally(() => setLoading(false));
  }
  useEffect(load, []);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  }

  function openEdit(j) {
    setEditing(j);
    setForm({ title: j.title, department: j.department, location: j.location, type: j.type, description: j.description });
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await api.patch(`/jobs/${editing.id}`, form);
        showToast("Job posting updated.", "success");
      } else {
        await api.post("/jobs", form);
        showToast("Job posting created.", "success");
      }
      setModalOpen(false);
      load();
    } catch (err) {
      showToast(err.response?.data?.message || "Something went wrong.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(j) {
    await api.patch(`/jobs/${j.id}`, { isActive: !j.isActive });
    showToast(`Posting ${!j.isActive ? "activated" : "deactivated"}.`, "success");
    load();
  }

  async function handleDelete() {
    await api.delete(`/jobs/${confirmTarget.id}`);
    showToast("Job posting deleted.", "success");
    setConfirmTarget(null);
    load();
  }

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-bold text-ink">Careers</h2>
        <button onClick={openCreate} className="btn-primary"><Plus className="h-4 w-4" /> Add job</button>
      </div>

      {jobs.length === 0 ? (
        <EmptyState icon={Briefcase} title="No job postings yet" action={<button onClick={openCreate} className="btn-primary">Add your first job</button>} />
      ) : (
        <div className="card !p-0 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-muted">
                <th className="px-6 py-3">Title</th>
                <th className="px-6 py-3">Department</th>
                <th className="px-6 py-3">Applications</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((j) => (
                <tr key={j.id} className="border-b border-line last:border-0 hover:bg-section">
                  <td className="px-6 py-3.5 font-medium text-ink">{j.title}</td>
                  <td className="px-6 py-3.5 text-muted">{j.department}</td>
                  <td className="px-6 py-3.5 text-muted">{j._count?.applications ?? 0}</td>
                  <td className="px-6 py-3.5">
                    <span className={`badge ${j.isActive ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-section text-muted border border-line"}`}>
                      {j.isActive ? "Active" : "Closed"}
                    </span>
                  </td>
                  <td className="px-6 py-3.5">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => toggleActive(j)} className="rounded-lg p-2 text-muted hover:bg-section hover:text-ink"><Power className="h-4 w-4" /></button>
                      <button onClick={() => openEdit(j)} className="rounded-lg p-2 text-muted hover:bg-section hover:text-ink"><Pencil className="h-4 w-4" /></button>
                      <button onClick={() => setConfirmTarget(j)} className="rounded-lg p-2 text-muted hover:bg-rose-50 hover:text-rose-600"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit job" : "Add job"} wide>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Title</label>
            <input required className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label">Department</label>
              <input required className="input" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
            </div>
            <div>
              <label className="label">Location</label>
              <input required className="input" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
            </div>
            <div>
              <label className="label">Type</label>
              <select className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                <option>Full-time</option>
                <option>Part-time</option>
                <option>Contract</option>
              </select>
            </div>
          </div>
          <div>
            <label className="label">Description</label>
            <textarea required rows={4} className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <button disabled={saving} className="btn-primary w-full">{saving ? "Saving..." : editing ? "Save changes" : "Create posting"}</button>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!confirmTarget}
        title="Delete this job posting?"
        description="This will permanently remove the posting and its applications."
        onCancel={() => setConfirmTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
