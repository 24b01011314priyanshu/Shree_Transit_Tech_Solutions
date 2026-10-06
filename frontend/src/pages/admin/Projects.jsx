import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, FolderKanban, Eye, EyeOff } from "lucide-react";
import api from "../../api/axios";
import { useToast } from "../../context/ToastContext";
import Modal from "../../components/ui/Modal";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import EmptyState from "../../components/ui/EmptyState";
import PageLoader from "../../components/common/PageLoader";
import ImageUpload from "../../components/ui/ImageUpload";

const emptyForm = { title: "", description: "", category: "", technologiesText: "", client: "", projectUrl: "", image: "", featured: false };

export default function AdminProjects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  function load() {
    api.get("/projects").then((res) => setProjects(res.data.projects)).finally(() => setLoading(false));
  }
  useEffect(load, []);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  }

  function openEdit(p) {
    setEditing(p);
    setForm({
      title: p.title,
      description: p.description,
      category: p.category,
      technologiesText: p.technologies.join(", "),
      client: p.client || "",
      projectUrl: p.projectUrl || "",
      image: p.image && !p.image.includes("placeholder") ? p.image : "",
      featured: p.featured,
    });
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    const payload = {
      title: form.title,
      description: form.description,
      category: form.category,
      technologies: form.technologiesText.split(",").map((t) => t.trim()).filter(Boolean),
      client: form.client,
      projectUrl: form.projectUrl,
      image: form.image || (editing ? "" : undefined),
      featured: form.featured,
    };
    try {
      if (editing) {
        await api.patch(`/projects/${editing.id}`, payload);
        showToast("Project updated.", "success");
      } else {
        await api.post("/projects", payload);
        showToast("Project created.", "success");
      }
      setModalOpen(false);
      load();
    } catch (err) {
      showToast(err.response?.data?.message || "Something went wrong.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function togglePublished(p) {
    await api.patch(`/projects/${p.id}`, { published: !p.published });
    showToast(`Project ${!p.published ? "published" : "unpublished"}.`, "success");
    load();
  }

  async function handleDelete() {
    await api.delete(`/projects/${confirmTarget.id}`);
    showToast("Project deleted.", "success");
    setConfirmTarget(null);
    load();
  }

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-bold text-ink">Projects</h2>
        <button onClick={openCreate} className="btn-primary"><Plus className="h-4 w-4" /> Add project</button>
      </div>

      {projects.length === 0 ? (
        <EmptyState icon={FolderKanban} title="No projects yet" action={<button onClick={openCreate} className="btn-primary">Add your first project</button>} />
      ) : (
        <div className="card !p-0 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-muted">
                <th className="px-6 py-3">Title</th>
                <th className="px-6 py-3">Category</th>
                <th className="px-6 py-3">Featured</th>
                <th className="px-6 py-3">Published</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((p) => (
                <tr key={p.id} className="border-b border-line last:border-0 hover:bg-section">
                  <td className="px-6 py-3.5 font-medium text-ink">{p.title}</td>
                  <td className="px-6 py-3.5 text-muted">{p.category}</td>
                  <td className="px-6 py-3.5">{p.featured ? <span className="badge bg-brand-50 text-brand-700">Featured</span> : "—"}</td>
                  <td className="px-6 py-3.5">
                    <span className={`badge ${p.published ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-section text-muted border border-line"}`}>
                      {p.published ? "Published" : "Draft"}
                    </span>
                  </td>
                  <td className="px-6 py-3.5">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => togglePublished(p)} className="rounded-lg p-2 text-muted hover:bg-section hover:text-ink">
                        {p.published ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                      <button onClick={() => openEdit(p)} className="rounded-lg p-2 text-muted hover:bg-section hover:text-ink">
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button onClick={() => setConfirmTarget(p)} className="rounded-lg p-2 text-muted hover:bg-rose-50 hover:text-rose-600">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit project" : "Add project"} wide>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Title</label>
            <input required className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea required rows={3} className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Category</label>
              <input required className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
            </div>
            <div>
              <label className="label">Client / industry</label>
              <input className="input" value={form.client} onChange={(e) => setForm({ ...form, client: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label">Technologies (comma separated)</label>
            <input className="input" value={form.technologiesText} onChange={(e) => setForm({ ...form, technologiesText: e.target.value })} />
          </div>
          <div>
            <label className="label">Project URL (optional)</label>
            <input className="input" value={form.projectUrl} onChange={(e) => setForm({ ...form, projectUrl: e.target.value })} />
          </div>

          <ImageUpload value={form.image} onChange={(url) => setForm({ ...form, image: url })} />

          <label className="flex items-center gap-2 text-sm text-ink">
            <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} />
            Feature this project on the homepage
          </label>
          <button disabled={saving} className="btn-primary w-full">{saving ? "Saving..." : editing ? "Save changes" : "Create project"}</button>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!confirmTarget}
        title="Delete this project?"
        description="This will permanently remove the project from the portfolio."
        onCancel={() => setConfirmTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}