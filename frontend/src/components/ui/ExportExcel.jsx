import { useState } from "react";
import { Download } from "lucide-react";
import api from "../../api/axios";
import { useToast } from "../../context/ToastContext";
import { downloadTicketsExcel, downloadErrorMessage } from "../../utils/ticket";

// Optional date range; khali chhodo to shuru se aaj tak ka sab kuch
export default function ExportExcel() {
  const { showToast } = useToast();
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleDownload() {
    setBusy(true);
    try {
      const params = {};
      if (from) params.from = from;
      if (to) params.to = to;
      await downloadTicketsExcel(api, params);
    } catch (err) {
      showToast(await downloadErrorMessage(err), "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap items-end gap-2">
      <div>
        <label className="label !mb-1 text-xs">From (optional)</label>
        <input type="date" className="input !py-1.5" value={from} onChange={(e) => setFrom(e.target.value)} />
      </div>
      <div>
        <label className="label !mb-1 text-xs">To (optional)</label>
        <input type="date" className="input !py-1.5" value={to} onChange={(e) => setTo(e.target.value)} />
      </div>
      <button disabled={busy} onClick={handleDownload} className="btn-secondary">
        <Download className="h-4 w-4" /> {busy ? "Preparing..." : "Download Excel"}
      </button>
    </div>
  );
}
