import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Newspaper, Eye, EyeOff } from "lucide-react";
import api from "../../api/axios";
import { useToast } from "../../context/ToastContext";
import Modal from "../../components/ui/Modal";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import EmptyState from "../../components/ui/EmptyState";
import PageLoader from "../../components/common/PageLoader";

const emptyForm = { title: "", excerpt: "", content: "", category: "", tagsText: "" };

export default function AdminBlogs() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  function load() {
    api.get("/blogs").then((res) => setBlogs(res.data.blogs)).finally(() => setLoading(false));
  }
  useEffect(load, []);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  }

  function openEdit(b) {
    setEditing(b);
    setForm({ title: b.title, excerpt: b.excerpt, content: b.content, category: b.category, tagsText: b.tags.join(", ") });
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    const payload = {
      title: form.title,
      excerpt: form.excerpt,
      content: form.content,
      category: form.category,
      tags: form.tagsText.split(",").map((t) => t.trim()).filter(Boolean),
    };
    try {
      if (editing) {
        await api.patch(`/blogs/${editing.id}`, payload);
        showToast("Post updated.", "success");
      } else {
        await api.post("/blogs", payload);
        showToast("Post created.", "success");
      }
      setModalOpen(false);
      load();
    } catch (err) {
      showToast(err.response?.data?.message || "Something went wrong.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function togglePublished(b) {
    await api.patch(`/blogs/${b.id}`, { published: !b.published });
    showToast(`Post ${!b.published ? "published" : "unpublished"}.`, "success");
    load();
  }

  async function handleDelete() {
    await api.delete(`/blogs/${confirmTarget.id}`);
    showToast("Post deleted.", "success");
    setConfirmTarget(null);
    load();
  }

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-bold text-ink">Blog posts</h2>
        <button onClick={openCreate} className="btn-primary"><Plus className="h-4 w-4" /> New post</button>
      </div>

      {blogs.length === 0 ? (
        <EmptyState icon={Newspaper} title="No posts yet" action={<button onClick={openCreate} className="btn-primary">Write your first post</button>} />
      ) : (
        <div className="card !p-0 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-muted">
                <th className="px-6 py-3">Title</th>
                <th className="px-6 py-3">Category</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Date</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {blogs.map((b) => (
                <tr key={b.id} className="border-b border-line last:border-0 hover:bg-section">
                  <td className="px-6 py-3.5 font-medium text-ink">{b.title}</td>
                  <td className="px-6 py-3.5 text-muted">{b.category}</td>
                  <td className="px-6 py-3.5">
                    <span className={`badge ${b.published ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-section text-muted border border-line"}`}>
                      {b.published ? "Published" : "Draft"}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 text-muted">{new Date(b.createdAt).toLocaleDateString()}</td>
                  <td className="px-6 py-3.5">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => togglePublished(b)} className="rounded-lg p-2 text-muted hover:bg-section hover:text-ink">
                        {b.published ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                      <button onClick={() => openEdit(b)} className="rounded-lg p-2 text-muted hover:bg-section hover:text-ink">
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button onClick={() => setConfirmTarget(b)} className="rounded-lg p-2 text-muted hover:bg-rose-50 hover:text-rose-600">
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

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit post" : "New post"} wide>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Title</label>
            <input required className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div>
            <label className="label">Excerpt</label>
            <input required className="input" value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} />
          </div>
          <div>
            <label className="label">Content</label>
            <textarea required rows={6} className="input" value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Category</label>
              <input required className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
            </div>
            <div>
              <label className="label">Tags (comma separated)</label>
              <input className="input" value={form.tagsText} onChange={(e) => setForm({ ...form, tagsText: e.target.value })} />
            </div>
          </div>
          <button disabled={saving} className="btn-primary w-full">{saving ? "Saving..." : editing ? "Save changes" : "Publish post"}</button>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!confirmTarget}
        title="Delete this post?"
        description="This will permanently remove the blog post."
        onCancel={() => setConfirmTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
