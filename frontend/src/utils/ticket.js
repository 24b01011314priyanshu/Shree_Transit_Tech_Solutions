export const ticketCode = (r) => `TKT-${String(r.ticketNo).padStart(4, "0")}`;

export const fmtDate = (d) =>
  new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

// Excel file download (auth header axios interceptor se lag jata hai)
export async function downloadTicketsExcel(api, params = {}) {
  const res = await api.get("/requests/export", { params, responseType: "blob" });
  const url = URL.createObjectURL(res.data);
  const a = document.createElement("a");
  a.href = url;
  a.download = `tickets-${new Date().toISOString().slice(0, 10)}.xlsx`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
