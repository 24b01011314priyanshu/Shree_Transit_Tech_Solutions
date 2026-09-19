import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Sparkles, Power } from "lucide-react";
import api from "../../api/axios";
import { useToast } from "../../context/ToastContext";
import Modal from "../../components/ui/Modal";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import EmptyState from "../../components/ui/EmptyState";
import PageLoader from "../../components/common/PageLoader";

const emptyForm = { title: "", shortDescription: "", fullDescription: "", icon: "Sparkles", featuresText: "", startingPrice: "" };

export default function AdminServices() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  function load() {
    api.get("/services").then((res) => setServices(res.data.services)).finally(() => setLoading(false));
  }
  useEffect(load, []);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  }

  function openEdit(s) {
    setEditing(s);
    setForm({
      title: s.title,
      shortDescription: s.shortDescription,
      fullDescription: s.fullDescription,
      icon: s.icon,
      featuresText: s.features.join("\n"),
      startingPrice: s.startingPrice || "",
    });
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    const payload = {
      title: form.title,
      shortDescription: form.shortDescription,
      fullDescription: form.fullDescription,
      icon: form.icon,
      features: form.featuresText.split("\n").map((f) => f.trim()).filter(Boolean),
      startingPrice: form.startingPrice || null,
    };
    try {
      if (editing) {
        await api.patch(`/services/${editing.id}`, payload);
        showToast("Service updated.", "success");
      } else {
        await api.post("/services", payload);
        showToast("Service created.", "success");
      }
      setModalOpen(false);
      load();
    } catch (err) {
      showToast(err.response?.data?.message || "Something went wrong.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(s) {
    await api.patch(`/services/${s.id}`, { isActive: !s.isActive });
    showToast(`Service ${!s.isActive ? "activated" : "deactivated"}.`, "success");
    load();
  }

  async function handleDelete() {
    await api.delete(`/services/${confirmTarget.id}`);
    showToast("Service deleted.", "success");
    setConfirmTarget(null);
    load();
  }

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-bold text-ink">Services</h2>
        <button onClick={openCreate} className="btn-primary"><Plus className="h-4 w-4" /> Add service</button>
      </div>

      {services.length === 0 ? (
        <EmptyState icon={Sparkles} title="No services yet" action={<button onClick={openCreate} className="btn-primary">Add your first service</button>} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <div key={s.id} className="card">
              <div className="flex items-start justify-between">
                <h3 className="font-semibold text-ink">{s.title}</h3>
                <span className={`badge ${s.isActive ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-rose-50 text-rose-700 border border-rose-200"}`}>
                  {s.isActive ? "Active" : "Inactive"}
                </span>
              </div>
              <p className="mt-2 line-clamp-2 text-sm text-muted">{s.shortDescription}</p>
              <div className="mt-4 flex justify-end gap-2 border-t border-line pt-3">
                <button onClick={() => toggleActive(s)} className="rounded-lg p-2 text-muted hover:bg-section hover:text-ink" title="Toggle active">
                  <Power className="h-4 w-4" />
                </button>
                <button onClick={() => openEdit(s)} className="rounded-lg p-2 text-muted hover:bg-section hover:text-ink" title="Edit">
                  <Pencil className="h-4 w-4" />
                </button>
                <button onClick={() => setConfirmTarget(s)} className="rounded-lg p-2 text-muted hover:bg-rose-50 hover:text-rose-600" title="Delete">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit service" : "Add service"} wide>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Title</label>
            <input required className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div>
            <label className="label">Short description</label>
            <input required className="input" value={form.shortDescription} onChange={(e) => setForm({ ...form, shortDescription: e.target.value })} />
          </div>
          <div>
            <label className="label">Full description</label>
            <textarea required rows={3} className="input" value={form.fullDescription} onChange={(e) => setForm({ ...form, fullDescription: e.target.value })} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Icon (lucide-react name)</label>
              <input className="input" placeholder="Code2" value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} />
            </div>
            <div>
              <label className="label">Starting price ($)</label>
              <input type="number" className="input" value={form.startingPrice} onChange={(e) => setForm({ ...form, startingPrice: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label">Features (one per line)</label>
            <textarea rows={4} className="input" value={form.featuresText} onChange={(e) => setForm({ ...form, featuresText: e.target.value })} />
          </div>
          <button disabled={saving} className="btn-primary w-full">{saving ? "Saving..." : editing ? "Save changes" : "Create service"}</button>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!confirmTarget}
        title="Delete this service?"
        description="This will permanently remove the service. Existing requests referencing it will be unaffected."
        onCancel={() => setConfirmTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
