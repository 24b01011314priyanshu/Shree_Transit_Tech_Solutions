import { useState } from "react";
import { UploadCloud, X } from "lucide-react";
import { toImageUrl } from "../../utils/imageUrl";

const CLOUD = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

export default function ImageUpload({ value, onChange, label = "Client logo" }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function handleFile(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!CLOUD || !PRESET) {
      setError("Cloudinary settings missing hain (Render ke Environment mein check karo).");
      return;
    }
    if (!file.type.startsWith("image/")) {
      setError("Sirf image file chuno.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Image 5MB se chhoti honi chahiye.");
      return;
    }
    setError("");
    setUploading(true);
    try {
      const data = new FormData();
      data.append("file", file);
      data.append("upload_preset", PRESET);
      const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD}/image/upload`, {
        method: "POST",
        body: data,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error?.message || "Upload failed");
      onChange(json.secure_url);
    } catch (err) {
      setError(err.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      <label className="label">{label}</label>
      <div className="flex items-center gap-3">
        <div className="flex h-16 w-28 shrink-0 items-center justify-center rounded-xl border border-line bg-white p-2">
          {value ? (
            <img src={toImageUrl(value)} alt="" className="max-h-full max-w-full object-contain" referrerPolicy="no-referrer" />
          ) : (
            <span className="text-xs text-muted">No logo</span>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <label className="btn-secondary cursor-pointer">
            <UploadCloud className="h-4 w-4" />
            {uploading ? "Uploading..." : value ? "Change" : "Choose file"}
            <input type="file" accept="image/*" className="hidden" onChange={handleFile} disabled={uploading} />
          </label>
          {value && (
            <button type="button" onClick={() => onChange("")} className="btn-ghost">
              <X className="h-4 w-4" /> Remove
            </button>
          )}
        </div>
      </div>
      {error && <p className="mt-1.5 text-xs text-rose-600">{error}</p>}
    </div>
  );
}