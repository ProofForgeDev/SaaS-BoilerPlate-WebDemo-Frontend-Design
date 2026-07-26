"use client";

import { Download, Loader2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { exportToCSV } from "@/lib/csv";
import { toast } from "sonner";

type Row = Record<string, unknown>;

export function CSVExportButton({
  rows,
  filename,
  columns,
  label = "Export CSV",
  size = "sm",
  variant = "outline",
}: {
  rows: Row[];
  filename: string;
  columns?: { key: string; label: string }[];
  label?: string;
  size?: "sm" | "default" | "lg" | "icon";
  variant?: "outline" | "ghost" | "default" | "secondary" | "destructive";
}) {
  const [loading, setLoading] = useState(false);

  const handleExport = () => {
    if (rows.length === 0) {
      toast.info("No data to export.");
      return;
    }
    setLoading(true);
    try {
      exportToCSV(rows, filename, columns);
      toast.success(`Exported ${rows.length} rows to ${filename}`);
    } catch {
      toast.error("Export failed.");
    } finally {
      setTimeout(() => setLoading(false), 500);
    }
  };

  return (
    <Button size={size} variant={variant} onClick={handleExport} disabled={loading}>
      {loading ? (
        <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
      ) : (
        <Download className="mr-1.5 h-3.5 w-3.5" />
      )}
      {label}
    </Button>
  );
}
