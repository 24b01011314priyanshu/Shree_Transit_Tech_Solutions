import { useEffect, useState } from "react";
import { Search, Users as UsersIcon, Trash2, ShieldCheck, ShieldOff } from "lucide-react";
import api from "../../api/axios";
import { useToast } from "../../context/ToastContext";
import EmptyState from "../../components/ui/EmptyState";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import PageLoader from "../../components/common/PageLoader";

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [confirmTarget, setConfirmTarget] = useState(null);
  const { showToast } = useToast();

  function load() {
    api.get("/users").then((res) => setUsers(res.data.users)).finally(() => setLoading(false));
  }
  useEffect(load, []);

  const filtered = users.filter(
    (u) => u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase())
  );

  async function toggleActive(u) {
    await api.patch(`/users/${u.id}`, { isActive: !u.isActive });
    showToast(`${u.name} is now ${!u.isActive ? "active" : "deactivated"}.`, "success");
    load();
  }

  async function handleDelete() {
    await api.delete(`/users/${confirmTarget.id}`);
    showToast("User deleted.", "success");
    setConfirmTarget(null);
    load();
  }

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-bold text-ink">Users</h2>
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input className="input pl-10" placeholder="Search users..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={UsersIcon} title="No users found" />
      ) : (
        <div className="card !p-0 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-muted">
                <th className="px-6 py-3">Name</th>
                <th className="px-6 py-3">Email</th>
                <th className="px-6 py-3">Role</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Joined</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u.id} className="border-b border-line last:border-0 hover:bg-section">
                  <td className="px-6 py-3.5 font-medium text-ink">{u.name}</td>
                  <td className="px-6 py-3.5 text-muted">{u.email}</td>
                  <td className="px-6 py-3.5">
                    <span className="badge bg-section text-ink border border-line">{u.role}</span>
                  </td>
                  <td className="px-6 py-3.5">
                    <span className={`badge ${u.isActive ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-rose-50 text-rose-700 border border-rose-200"}`}>
                      {u.isActive ? "Active" : "Deactivated"}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 text-muted">{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td className="px-6 py-3.5">
                    <div className="flex justify-end gap-2">
                      {u.role !== "ADMIN" && (
                        <>
                          <button onClick={() => toggleActive(u)} className="rounded-lg p-2 text-muted hover:bg-section hover:text-ink" title={u.isActive ? "Deactivate" : "Activate"}>
                            {u.isActive ? <ShieldOff className="h-4 w-4" /> : <ShieldCheck className="h-4 w-4" />}
                          </button>
                          <button onClick={() => setConfirmTarget(u)} className="rounded-lg p-2 text-muted hover:bg-rose-50 hover:text-rose-600" title="Delete">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={!!confirmTarget}
        title="Delete this user?"
        description={`This will permanently remove ${confirmTarget?.name} and all their requests. This cannot be undone.`}
        onCancel={() => setConfirmTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
