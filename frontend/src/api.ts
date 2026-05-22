const API = "/api";

export async function uploadCsv(file: File): Promise<{ rows: number; schema: Record<string, unknown> }> {
  const fd = new FormData();
  fd.append("file", file);
  const res = await fetch(`${API}/upload`, { method: "POST", body: fd });
  if (!res.ok) throw new Error(`Upload failed: ${res.status}`);
  return res.json();
}

export async function fetchView<T>(path: string): Promise<T> {
  const res = await fetch(`${API}${path}`);
  if (!res.ok) throw new Error(`Fetch ${path} failed: ${res.status}`);
  return res.json();
}

export function downloadPdf(): void {
  window.location.href = `${API}/export/pdf`;
}
