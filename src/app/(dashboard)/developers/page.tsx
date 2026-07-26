"use client";

import * as React from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  KeyRound,
  Plus,
  Copy,
  Check,
  Trash2,
  Code2,
  Zap,
  Loader2,
  ExternalLink,
  ShieldCheck,
  AlertTriangle,
  FileCode2,
  Clock,
  Webhook,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { WebhooksManager } from "@/components/dashboard/webhooks-manager";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { RATE_LIMIT_PLAN_TABLE } from "@/lib/rate-limit";

type ApiKey = {
  id: string;
  name: string;
  keyPrefix: string;
  lastUsedAt: string | null;
  createdAt: string;
};

function formatDate(iso: string | null) {
  if (!iso) return "never";
  try {
    const d = new Date(iso);
    return d.toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return iso;
  }
}

function relativeFromNow(iso: string | null) {
  if (!iso) return null;
  const diff = Date.now() - new Date(iso).getTime();
  if (diff < 60_000) return "just now";
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
  return `${Math.floor(diff / 86_400_000)}d ago`;
}

export default function DevelopersPage() {
  const [keys, setKeys] = React.useState<ApiKey[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [createOpen, setCreateOpen] = React.useState(false);
  const [newKey, setNewKey] = React.useState<string | null>(null);

  const fetchKeys = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/api-keys");
      const data = await res.json();
      if (res.ok) setKeys(data.keys ?? []);
      else toast.error("Failed to load API keys");
    } catch {
      toast.error("Network error loading API keys");
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void fetchKeys();
  }, [fetchKeys]);

  async function handleCreate(name: string) {
    const t = toast.loading("Creating API key…");
    try {
      const res = await fetch("/api/api-keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message ?? data.error ?? "Failed to create key", { id: t });
        return false;
      }
      toast.success("API key created. Copy it now — it won't be shown again.", { id: t });
      setNewKey(data.key);
      setCreateOpen(false);
      void fetchKeys();
      return true;
    } catch {
      toast.error("Network error", { id: t });
      return false;
    }
  }

  async function handleRevoke(key: ApiKey) {
    const t = toast.loading(`Revoking "${key.name}"…`);
    try {
      const res = await fetch(`/api/api-keys/${key.id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.message ?? data.error ?? "Failed to revoke", { id: t });
        return;
      }
      toast.success(`Revoked "${key.name}"`, { id: t });
      void fetchKeys();
    } catch {
      toast.error("Network error", { id: t });
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-semibold tracking-tight sm:text-2xl">
            <KeyRound className="h-5 w-5 text-foreground/70" />
            API &amp; Keys
          </h1>
          <p className="mt-1 text-sm text-foreground/55">
            Programmatic access to your Nebula workspace.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href="/api/openapi" target="_blank" rel="noreferrer">
              <FileCode2 className="mr-1.5 h-3.5 w-3.5" /> View OpenAPI spec
              <ExternalLink className="ml-1 h-3 w-3 opacity-60" />
            </Link>
          </Button>
          <Dialog open={createOpen} onOpenChange={(o) => { setCreateOpen(o); if (!o) setNewKey(null); }}>
            <Button size="sm" onClick={() => setCreateOpen(true)}>
              <Plus className="mr-1.5 h-3.5 w-3.5" /> Create API key
            </Button>
            <CreateKeyDialog onCreate={handleCreate} />
          </Dialog>
        </div>
      </div>

      {/* Newly created key banner */}
      {newKey && <CreatedKeyBanner apiKey={newKey} onDismiss={() => setNewKey(null)} />}

      {/* API Keys table */}
      <Card className="border-border/60 bg-card/40 backdrop-blur">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
          <div>
            <CardTitle className="text-base">Your API keys</CardTitle>
            <CardDescription className="text-xs">
              Keys are hashed at rest. The full secret is shown only once at creation.
            </CardDescription>
          </div>
          <Badge variant="outline" className="bg-card/60">
            {keys.length} active
          </Badge>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center py-12 text-sm text-foreground/55">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading…
            </div>
          ) : keys.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
              <div className="grid h-12 w-12 place-items-center rounded-full bg-brand-gradient-soft">
                <KeyRound className="h-5 w-5 text-foreground/60" />
              </div>
              <p className="text-sm font-medium">No API keys yet</p>
              <p className="text-xs text-foreground/55">
                Create your first key to start calling the Nebula API.
              </p>
              <Button size="sm" className="mt-2" onClick={() => setCreateOpen(true)}>
                <Plus className="mr-1.5 h-3.5 w-3.5" /> Create API key
              </Button>
            </div>
          ) : (
            <div className="max-h-96 overflow-y-auto scrollbar-thin">
              <Table>
                <TableHeader className="sticky top-0 z-10 bg-card/95 backdrop-blur">
                  <TableRow className="border-border/60 hover:bg-transparent">
                    <TableHead className="pl-6">Name</TableHead>
                    <TableHead>Prefix</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead>Last used</TableHead>
                    <TableHead className="pr-6 text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {keys.map((k) => (
                    <TableRow key={k.id} className="border-border/40">
                      <TableCell className="pl-6">
                        <div className="flex items-center gap-2">
                          <KeyRound className="h-3.5 w-3.5 text-foreground/40" />
                          <span className="text-sm font-medium">{k.name}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <code className="rounded bg-muted/60 px-1.5 py-0.5 font-mono text-xs text-foreground/70">
                          {k.keyPrefix}…
                        </code>
                      </TableCell>
                      <TableCell className="text-xs text-foreground/55">
                        {formatDate(k.createdAt)}
                      </TableCell>
                      <TableCell className="text-xs text-foreground/55">
                        {relativeFromNow(k.lastUsedAt) ?? formatDate(k.lastUsedAt)}
                      </TableCell>
                      <TableCell className="pr-6 text-right">
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 text-xs text-muted-foreground hover:text-destructive"
                            >
                              <Trash2 className="mr-1 h-3.5 w-3.5" /> Revoke
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Revoke this API key?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Any application using <strong>{k.name}</strong> ({k.keyPrefix}…)
                                will immediately stop working. This cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                onClick={() => handleRevoke(k)}
                              >
                                Revoke
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Rate limiting */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="border-border/60 bg-card/40 backdrop-blur lg:col-span-1">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Zap className="h-4 w-4 text-foreground/60" />
              Rate limiting
            </CardTitle>
            <CardDescription className="text-xs">
              Every API key is throttled per minute.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-xs text-foreground/60">
              Requests are bucketed per API key on a 60-second fixed window using an in-memory
              token bucket. When you exceed the limit, you&apos;ll get a{" "}
              <code className="rounded bg-muted/60 px-1 font-mono text-[10px]">429</code> with
              the <code className="rounded bg-muted/60 px-1 font-mono text-[10px]">Retry-After</code>{" "}
              header.
            </p>
            <div className="overflow-hidden rounded-lg border border-border/60">
              <Table>
                <TableHeader>
                  <TableRow className="border-border/60 hover:bg-transparent">
                    <TableHead className="pl-3 py-2 text-xs">Plan</TableHead>
                    <TableHead className="py-2 text-xs">Limit</TableHead>
                    <TableHead className="pr-3 py-2 text-xs">Note</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {RATE_LIMIT_PLAN_TABLE.map((row) => (
                    <TableRow key={row.plan} className="border-border/40">
                      <TableCell className="pl-3 py-2 text-xs font-medium">{row.plan}</TableCell>
                      <TableCell className="py-2 text-xs font-mono">{row.limit}</TableCell>
                      <TableCell className="pr-3 py-2 text-xs text-foreground/55">{row.note}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <p className="flex items-start gap-1.5 text-[11px] text-foreground/50">
              <ShieldCheck className="mt-0.5 h-3 w-3 shrink-0" />
              Enterprise is unlimited under fair use — contact sales for dedicated quotas.
            </p>
          </CardContent>
        </Card>

        {/* API Documentation */}
        <Card className="border-border/60 bg-card/40 backdrop-blur lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Code2 className="h-4 w-4 text-foreground/60" />
              API documentation
            </CardTitle>
            <CardDescription className="text-xs">
              Base URL: <code className="font-mono">https://api.nebula.dev</code> · Auth via{" "}
              <code className="font-mono">Authorization: Bearer nbla_…</code>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <CodeBlock
              title="GET /api/usage — cURL"
              code={`# Get current usage + plan limits
curl https://api.nebula.dev/api/usage \\
  -H "Authorization: Bearer nbla_your_key_here" \\
  -H "Accept: application/json"`}
            />
            <CodeBlock
              title="GET /api/activity — JavaScript fetch"
              code={`// List the last 50 activity log entries
const res = await fetch("https://api.nebula.dev/api/activity", {
  headers: {
    "Authorization": "Bearer nbla_your_key_here",
    "Accept": "application/json",
  },
});
const { activities } = await res.json();
console.log(activities);`}
            />
            <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-3">
              <p className="flex items-start gap-2 text-xs text-foreground/70">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
                <span>
                  Treat your API key like a password. Never commit it to source control or ship
                  it in client-side code — call Nebula from your backend.
                </span>
              </p>
            </div>
            <p className="flex items-center gap-1.5 text-[11px] text-foreground/50">
              <Clock className="h-3 w-3" />
              Rate-limited responses include <code className="font-mono">X-RateLimit-*</code>{" "}
              headers and a <code className="font-mono">Retry-After</code> value in seconds.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Webhooks */}
      <Card className="border-border/60 bg-card/40 backdrop-blur">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Webhook className="h-4 w-4 text-foreground/60" />
            Webhooks
          </CardTitle>
          <CardDescription className="text-xs">
            Receive HTTP notifications when events happen in your workspace.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <WebhooksManager />
        </CardContent>
      </Card>
    </div>
  );
}

/* ---------- Created key banner (full secret, shown ONCE) ---------- */

function CreatedKeyBanner({ apiKey, onDismiss }: { apiKey: string; onDismiss: () => void }) {
  const [copied, setCopied] = React.useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(apiKey);
      setCopied(true);
      toast.success("API key copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Couldn't access clipboard");
    }
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border/60 bg-brand-gradient-soft backdrop-blur">
      <div className="border-b border-border/40 p-4">
        <div className="flex items-start gap-3">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-background/60">
            <KeyRound className="h-4 w-4 text-foreground/70" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">Your new API key</p>
            <p className="text-xs text-foreground/60">
              Copy it now — Nebula never shows the full secret again.
            </p>
          </div>
          <Button variant="ghost" size="sm" className="h-8 text-xs" onClick={onDismiss}>
            Dismiss
          </Button>
        </div>
      </div>
      <div className="space-y-3 p-4">
        <div className="flex items-center gap-2">
          <code className="block flex-1 truncate rounded-lg border border-border/60 bg-background/70 px-3 py-2.5 font-mono text-xs">
            {apiKey}
          </code>
          <Button size="sm" onClick={copy} className="shrink-0">
            {copied ? (
              <>
                <Check className="mr-1.5 h-3.5 w-3.5" /> Copied
              </>
            ) : (
              <>
                <Copy className="mr-1.5 h-3.5 w-3.5" /> Copy
              </>
            )}
          </Button>
        </div>
        <p className="flex items-start gap-1.5 text-[11px] text-foreground/60">
          <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0 text-amber-500" />
          Store this in a secrets manager (e.g. 1Password, Doppler, AWS Secrets Manager). If you
          lose it, revoke the key and create a new one.
        </p>
      </div>
    </div>
  );
}

/* ---------- Create key dialog ---------- */

function CreateKeyDialog({ onCreate }: { onCreate: (name: string) => Promise<boolean> }) {
  const [name, setName] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setSubmitting(true);
    const ok = await onCreate(name.trim());
    setSubmitting(false);
    if (ok) setName("");
  }

  return (
    <DialogContent className="sm:max-w-md">
      <DialogHeader>
        <DialogTitle>Create a new API key</DialogTitle>
        <DialogDescription>
          Give it a name that reminds you where it&apos;s used (e.g.{" "}
          <code className="font-mono text-[11px]">production-backend</code>).
        </DialogDescription>
      </DialogHeader>
      <form onSubmit={submit} className="space-y-3">
        <div className="space-y-2">
          <Label htmlFor="key-name">Key name</Label>
          <Input
            id="key-name"
            placeholder="production-backend"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
            maxLength={60}
          />
        </div>
        <DialogFooter>
          <Button type="submit" disabled={submitting || !name.trim()}>
            {submitting ? (
              <>
                <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> Creating…
              </>
            ) : (
              <>
                <Plus className="mr-1.5 h-3.5 w-3.5" /> Create key
              </>
            )}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}

/* ---------- Code block ---------- */

function CodeBlock({ title, code }: { title: string; code: string }) {
  const [copied, setCopied] = React.useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      toast.success("Snippet copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Couldn't access clipboard");
    }
  }

  return (
    <div className="overflow-hidden rounded-lg border border-border/60 bg-background/70">
      <div className="flex items-center justify-between border-b border-border/40 px-3 py-2">
        <span className="text-xs font-medium text-foreground/70">{title}</span>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 px-2 text-xs text-foreground/55 hover:text-foreground"
          onClick={copy}
        >
          {copied ? (
            <>
              <Check className="mr-1 h-3 w-3" /> Copied
            </>
          ) : (
            <>
              <Copy className="mr-1 h-3 w-3" /> Copy
            </>
          )}
        </Button>
      </div>
      <pre className="scrollbar-thin overflow-x-auto p-3 font-mono text-xs leading-relaxed text-foreground/85">
        <code>{code}</code>
      </pre>
    </div>
  );
}
