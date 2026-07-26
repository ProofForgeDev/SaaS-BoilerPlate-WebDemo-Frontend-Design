"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowLeft,
  FolderKanban,
  Activity,
  Zap,
  AlertTriangle,
  Gauge,
  Settings,
  Trash2,
  KeyRound,
  Copy,
  Check,
  Loader2,
  Pencil,
  ExternalLink,
  Unlink,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

const COLOR_MAP: Record<string, string> = {
  indigo: "oklch(0.65 0.24 285)",
  purple: "oklch(0.7 0.2 330)",
  pink: "oklch(0.72 0.2 360)",
  emerald: "oklch(0.72 0.18 150)",
  amber: "oklch(0.75 0.18 80)",
  cyan: "oklch(0.7 0.18 200)",
  rose: "oklch(0.65 0.22 15)",
};

type Stat = {
  totalRequests: number;
  totalErrors: number;
  errorRate: string;
  avgLatency: number;
  usageData: { date: string; requests: number; errors: number }[];
};

type Project = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  status: string;
  color: string;
  createdAt: string;
  updatedAt: string;
  apiKeyId: string | null;
};

const tooltipStyle = {
  backgroundColor: "oklch(0.17 0.025 280 / 0.95)",
  border: "1px solid oklch(1 0 0 / 0.1)",
  borderRadius: "0.5rem",
  fontSize: "12px",
  color: "oklch(0.97 0.01 280)",
  backdropFilter: "blur(8px)",
};

export function ProjectDetailClient({
  project,
  apiKeyName,
  apiKeyPrefix,
  apiKeyId,
  availableKeys,
  stats,
  plan,
}: {
  project: Project;
  apiKeyName: string | null;
  apiKeyPrefix: string | null;
  apiKeyId: string | null;
  availableKeys: { id: string; name: string; keyPrefix: string; lastUsedAt: string | null }[];
  stats: Stat;
  plan: string;
}) {
  const router = useRouter();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [assigning, setAssigning] = useState(false);

  const color = COLOR_MAP[project.color] ?? COLOR_MAP.indigo;
  const created = new Date(project.createdAt).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const handleDelete = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/projects/${project.slug}`, { method: "DELETE" });
      if (!res.ok) {
        toast.error("Failed to delete project.");
        return;
      }
      toast.success("Project deleted.");
      router.push("/projects");
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  const handleAssignKey = async (keyId: string | null) => {
    setAssigning(true);
    try {
      const res = await fetch(`/api/projects/${project.slug}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKeyId: keyId }),
      });
      if (!res.ok) {
        const data = await res.json();
        toast.error(data.error ?? "Failed to assign API key.");
        return;
      }
      toast.success(keyId ? "API key linked to project." : "API key unlinked.");
      router.refresh();
    } finally {
      setAssigning(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb + header */}
      <div className="space-y-4">
        <Link
          href="/projects"
          className="inline-flex items-center gap-1.5 text-xs text-foreground/50 transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-3 w-3" /> Back to projects
        </Link>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <div
              className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-white shadow-lg"
              style={{ backgroundColor: color, boxShadow: `0 8px 30px -8px ${color}` }}
            >
              <FolderKanban className="h-7 w-7" />
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
                  {project.name}
                </h1>
                <Badge
                  className={cn(
                    "border-0",
                    project.status === "active" && "bg-emerald-500/15 text-emerald-400",
                    project.status === "paused" && "bg-amber-500/15 text-amber-400",
                    project.status === "archived" && "bg-muted text-foreground/50"
                  )}
                >
                  <span className="mr-1 h-1.5 w-1.5 rounded-full bg-current" />
                  {project.status}
                </Badge>
              </div>
              <p className="mt-1 font-mono text-xs text-foreground/45">{project.slug}</p>
              {project.description && (
                <p className="mt-2 max-w-lg text-sm text-foreground/60">
                  {project.description}
                </p>
              )}
              <p className="mt-1 text-xs text-foreground/40">Created {created}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
              <Pencil className="mr-1.5 h-3.5 w-3.5" /> Edit
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="text-destructive hover:text-destructive"
              onClick={() => setDeleteOpen(true)}
            >
              <Trash2 className="mr-1.5 h-3.5 w-3.5" /> Delete
            </Button>
          </div>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={<Activity className="h-4 w-4" />}
          label="Total requests"
          value={stats.totalRequests.toLocaleString()}
          sub="last 30 days"
          color="oklch(0.65 0.24 285)"
        />
        <StatCard
          icon={<Zap className="h-4 w-4" />}
          label="Avg latency"
          value={`${stats.avgLatency}ms`}
          sub="p50"
          color="oklch(0.7 0.18 200)"
        />
        <StatCard
          icon={<AlertTriangle className="h-4 w-4" />}
          label="Error rate"
          value={`${stats.errorRate}%`}
          sub={`${stats.totalErrors} errors`}
          color="oklch(0.7 0.2 22)"
        />
        <StatCard
          icon={<Gauge className="h-4 w-4" />}
          label="Uptime"
          value="99.98%"
          sub="last 30 days"
          color="oklch(0.72 0.18 150)"
        />
      </div>

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="border-border/60 bg-card/40 backdrop-blur">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Request volume</CardTitle>
            <CardDescription className="text-xs">Daily requests over the last 30 days</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={stats.usageData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="reqArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={color} stopOpacity={0.45} />
                    <stop offset="100%" stopColor={color} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(1 0 0 / 0.06)" vertical={false} />
                <XAxis
                  dataKey="date"
                  stroke="oklch(0.68 0.02 280)"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                  interval={4}
                />
                <YAxis
                  stroke="oklch(0.68 0.02 280)"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `${v / 1000}k`}
                />
                <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [`${v.toLocaleString()} req`, ""]} />
                <Area type="monotone" dataKey="requests" stroke={color} strokeWidth={2.5} fill="url(#reqArea)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-border/60 bg-card/40 backdrop-blur">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Errors</CardTitle>
            <CardDescription className="text-xs">Daily error count over the last 30 days</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={stats.usageData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="errBar" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="oklch(0.7 0.2 22)" />
                    <stop offset="100%" stopColor="oklch(0.6 0.18 22)" stopOpacity={0.5} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(1 0 0 / 0.06)" vertical={false} />
                <XAxis
                  dataKey="date"
                  stroke="oklch(0.68 0.02 280)"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                  interval={4}
                />
                <YAxis
                  stroke="oklch(0.68 0.02 280)"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [`${v} errors`, ""]} cursor={{ fill: "oklch(1 0 0 / 0.04)" }} />
                <Bar dataKey="errors" fill="url(#errBar)" radius={[4, 4, 0, 0]} maxBarSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* API key + Quick start */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="border-border/60 bg-card/40 backdrop-blur">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium">
              <KeyRound className="h-4 w-4" /> Associated API key
            </CardTitle>
            <CardDescription className="text-xs">
              Link an API key to scope requests to this project.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {availableKeys.length === 0 ? (
              <div className="space-y-3">
                <p className="text-sm text-foreground/55">
                  You don&apos;t have any API keys yet. Create one to link it
                  to this project.
                </p>
                <Button asChild size="sm">
                  <Link href="/developers">
                    <KeyRound className="mr-1.5 h-3.5 w-3.5" /> Create API key
                  </Link>
                </Button>
              </div>
            ) : (
              <>
                {/* Currently assigned key */}
                {apiKeyId && apiKeyName ? (
                  <div className="flex items-center justify-between rounded-lg border border-border/60 bg-background/30 p-3">
                    <div className="flex items-center gap-3">
                      <div className="grid h-9 w-9 place-items-center rounded-lg bg-brand-gradient-soft">
                        <KeyRound className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">{apiKeyName}</p>
                        <p className="font-mono text-xs text-foreground/45">{apiKeyPrefix}…</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          if (apiKeyPrefix) {
                            navigator.clipboard.writeText(apiKeyPrefix);
                            setCopied(true);
                            setTimeout(() => setCopied(false), 2000);
                            toast.success("Prefix copied.");
                          }
                        }}
                      >
                        {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:text-destructive"
                        onClick={() => handleAssignKey(null)}
                        disabled={assigning}
                      >
                        <Unlink className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-lg border border-dashed border-border/60 bg-background/20 p-3 text-center">
                    <p className="text-xs text-foreground/50">
                      No key linked — select one below
                    </p>
                  </div>
                )}

                {/* Key selector */}
                <div className="space-y-1.5">
                  <Label className="text-xs text-foreground/55">
                    {apiKeyId ? "Switch key" : "Select a key"}
                  </Label>
                  <Select
                    value={apiKeyId ?? ""}
                    onValueChange={(v) => handleAssignKey(v)}
                    disabled={assigning}
                  >
                    <SelectTrigger size="sm" className="h-9">
                      <SelectValue placeholder="Choose an API key…" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableKeys.map((k) => (
                        <SelectItem key={k.id} value={k.id}>
                          <span className="font-medium">{k.name}</span>
                          <span className="ml-2 font-mono text-xs text-foreground/45">
                            {k.keyPrefix}…
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <Button asChild variant="outline" size="sm" className="w-full">
                  <Link href="/developers">
                    Manage all keys <ExternalLink className="ml-1 h-3 w-3" />
                  </Link>
                </Button>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="border-border/60 bg-card/40 backdrop-blur">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Quick start</CardTitle>
            <CardDescription className="text-xs">Make your first API call</CardDescription>
          </CardHeader>
          <CardContent>
            <pre className="overflow-x-auto rounded-lg border border-border/60 bg-background/40 p-3 text-[11px] leading-relaxed scrollbar-thin">
              <code className="font-mono text-foreground/80">{`curl https://api.nebula.dev/v1/usage \\
  -H "Authorization: Bearer nbla_..." \\
  -H "X-Project: ${project.slug}"`}</code>
            </pre>
            <p className="mt-2 text-xs text-foreground/45">
              Replace <code className="font-mono text-foreground/60">nbla_…</code> with your API key.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Edit dialog */}
      <EditProjectDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        project={project}
        onUpdated={() => router.refresh()}
      />

      {/* Delete dialog */}
      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {project.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the project. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Delete project"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  sub,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub: string;
  color: string;
}) {
  return (
    <Card className="relative overflow-hidden border-border/60 bg-card/40 backdrop-blur">
      <div className="absolute right-0 top-0 h-20 w-20 rounded-full blur-2xl" style={{ backgroundColor: `${color}20` }} />
      <CardContent className="relative p-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-foreground/55">{label}</span>
          <span className="grid h-8 w-8 place-items-center rounded-lg" style={{ backgroundColor: `${color}20`, color }}>
            {icon}
          </span>
        </div>
        <div className="mt-2 text-2xl font-semibold tracking-tight">{value}</div>
        <div className="mt-0.5 text-xs text-foreground/45">{sub}</div>
      </CardContent>
    </Card>
  );
}

function EditProjectDialog({
  open,
  onOpenChange,
  project,
  onUpdated,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  project: Project;
  onUpdated: () => void;
}) {
  const [name, setName] = useState(project.name);
  const [description, setDescription] = useState(project.description ?? "");
  const [color, setColor] = useState(project.color);
  const [status, setStatus] = useState(project.status);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function onSave() {
    setLoading(true);
    try {
      const res = await fetch(`/api/projects/${project.slug}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description, color, status }),
      });
      if (!res.ok) {
        const data = await res.json();
        toast.error(data.error ?? "Failed to update project.");
        return;
      }
      toast.success("Project updated.");
      onOpenChange(false);
      onUpdated();
      if (name !== project.name) {
        const data = await res.json();
        router.push(`/projects/${data.project.slug}`);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit project</DialogTitle>
          <DialogDescription>Update your project details.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="edit-name">Project name</Label>
            <Input id="edit-name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="edit-desc">Description</Label>
            <Textarea id="edit-desc" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Status</Label>
            <div className="flex gap-2">
              {["active", "paused", "archived"].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStatus(s)}
                  className={cn(
                    "flex-1 rounded-lg border px-3 py-2 text-xs font-medium capitalize transition-all",
                    status === s
                      ? "border-border bg-accent text-foreground"
                      : "border-border/50 text-foreground/55 hover:bg-accent/40"
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Color</Label>
            <div className="flex flex-wrap gap-2">
              {Object.entries(COLOR_MAP).map(([c, val]) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={cn(
                    "h-8 w-8 rounded-lg transition-all",
                    color === c
                      ? "ring-2 ring-foreground ring-offset-2 ring-offset-background"
                      : "opacity-60 hover:opacity-100"
                  )}
                  style={{ backgroundColor: val }}
                  aria-label={c}
                />
              ))}
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={onSave} disabled={!name.trim() || loading}>
            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Save changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
