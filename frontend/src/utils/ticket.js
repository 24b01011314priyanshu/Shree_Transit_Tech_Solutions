export const ticketCode = (r) => `TKT-${String(r.ticketNo).padStart(4, "0")}`;

export const fmtDate = (d) =>
  new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

// Blob wale response mein server ka error message padhne ke liye
export async function downloadErrorMessage(err) {
  const data = err?.response?.data;
  if (data instanceof Blob) {
    try {
      const msg = JSON.parse(await data.text()).message;
      if (msg) return msg;
    } catch {
      /* ignore */
    }
  }
  const status = err?.response?.status;
  return data?.message || (status ? `Download failed (error ${status}).` : "Download failed. Please check your connection.");
}

async function saveBlob(api, url, params, filename) {
  const res = await api.get(url, { params, responseType: "blob" });
  const href = URL.createObjectURL(res.data);
  const a = document.createElement("a");
  a.href = href;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(href);
}

// Saari (apni) tickets ka Excel
export const downloadTicketsExcel = (api, params = {}) =>
  saveBlob(api, "/requests/export", params, `tickets-${new Date().toISOString().slice(0, 10)}.xlsx`);

// Sirf ek ticket ka Excel
export const downloadTicketExcel = (api, request) =>
  saveBlob(api, `/requests/${request.id}/export`, {}, `${ticketCode(request)}.xlsx`);
