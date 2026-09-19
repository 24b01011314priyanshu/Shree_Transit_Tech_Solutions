import { useState } from "react";
import { User, Phone, Save, Lock } from "lucide-react";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";

export default function Profile() {
  const { user, updateUser } = useAuth();
  const { showToast } = useToast();
  const [form, setForm] = useState({ name: user?.name || "", phone: user?.phone || "" });
  const [pwForm, setPwForm] = useState({ currentPassword: "", newPassword: "" });
  const [saving, setSaving] = useState(false);
  const [changingPw, setChangingPw] = useState(false);

  async function handleProfileSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.patch("/auth/profile", form);
      updateUser(res.data.user);
      showToast("Profile updated.", "success");
    } catch (err) {
      showToast(err.response?.data?.message || "Something went wrong.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handlePasswordChange(e) {
    e.preventDefault();
    setChangingPw(true);
    try {
      await api.patch("/auth/change-password", pwForm);
      showToast("Password updated.", "success");
      setPwForm({ currentPassword: "", newPassword: "" });
    } catch (err) {
      showToast(err.response?.data?.message || "Something went wrong.", "error");
    } finally {
      setChangingPw(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div>
        <h2 className="text-xl font-bold text-ink">Profile settings</h2>
        <p className="mt-1 text-sm text-muted">Update your personal details and password.</p>
      </div>

      <form onSubmit={handleProfileSave} className="card space-y-4">
        <h3 className="font-semibold text-ink">Personal information</h3>
        <div>
          <label className="label">Full name</label>
          <div className="relative">
            <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input type="tel" autoComplete="off" className="input pl-10" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
        </div>
        <div>
          <label className="label">Email</label>
          <input className="input bg-section" value={user?.email} disabled />
        </div>
        <div>
          <label className="label">Phone</label>
          <div className="relative">
            <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input className="input pl-10" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
        </div>
        <button disabled={saving} className="btn-primary">
          <Save className="h-4 w-4" /> {saving ? "Saving..." : "Save changes"}
        </button>
      </form>

      <form onSubmit={handlePasswordChange} className="card space-y-4">
        <h3 className="font-semibold text-ink">Change password</h3>
        <div>
          <label className="label">Current password</label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input type="password" required className="input pl-10" value={pwForm.currentPassword} onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })} />
          </div>
        </div>
        <div>
          <label className="label">New password</label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input type="password" required minLength={6} className="input pl-10" value={pwForm.newPassword} onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })} />
          </div>
        </div>
        <button disabled={changingPw} className="btn-secondary">
          {changingPw ? "Updating..." : "Update password"}
        </button>
      </form>
    </div>
  );
}
