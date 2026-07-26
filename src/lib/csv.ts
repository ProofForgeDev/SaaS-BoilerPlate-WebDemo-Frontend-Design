/**
 * Convert an array of objects to CSV format and trigger a browser download.
 */
export function exportToCSV<T extends Record<string, unknown>>(
  rows: T[],
  filename: string,
  columns?: { key: keyof T; label: string }[]
) {
  if (rows.length === 0) {
    // Still produce a header-only file if columns are specified.
    if (!columns) return;
    const header = columns.map((c) => escapeCSV(c.label)).join(",");
    download(filename, header + "\n");
    return;
  }

  const cols =
    columns ?? (Object.keys(rows[0]).map((k) => ({ key: k as keyof T, label: k })));

  const header = cols.map((c) => escapeCSV(c.label)).join(",");
  const body = rows
    .map((row) => cols.map((c) => escapeCSV(formatValue(row[c.key]))).join(","))
    .join("\n");

  download(filename, header + "\n" + body + "\n");
}

function escapeCSV(value: string): string {
  if (value.includes(",") || value.includes('"') || value.includes("\n")) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function formatValue(v: unknown): string {
  if (v === null || v === undefined) return "";
  if (v instanceof Date) return v.toISOString();
  if (typeof v === "object") return JSON.stringify(v);
  return String(v);
}

function download(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
