"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  KeyRound,
  Plus,
  Copy,
  Check,
  Loader2,
  Trash2,
  AlertTriangle,
  Calendar,
  Activity,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export type ApiKeyRow = {
  id: string;
  name: string;
  keyPrefix: string;
  lastUsedAt: string | null;
  createdAt: string;
};

function formatRelative(iso: string | null) {
  if (!iso) return "Never";
  const d = new Date(iso);
  const diff = Date.now() - d.getTime();
  const min = Math.floor(diff / 60000);
  if (min < 1) return "Just now";
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const day = Math.floor(hr / 24);
  if (day < 30) return `${day}d ago`;
  return d.toLocaleDateString();
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function maskPrefix(prefix: string) {
  return `${prefix}${"•".repeat(8)}`;
}

export function ApiKeysManager({ initialKeys }: { initialKeys: ApiKeyRow[] }) {
  const qc = useQueryClient();
  const [createOpen, setCreateOpen] = useState(false);

  const { data, isLoading, isFetching } = useQuery<ApiKeyRow[]>({
    queryKey: ["api-keys"],
    queryFn: async () => {
      const res = await fetch("/api/api-keys", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? "Failed to load keys");
      return data.keys as ApiKeyRow[];
    },
    initialData: initialKeys,
  });

  const keys = data ?? initialKeys;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-0.5">
          <p className="text-sm text-foreground/70">
            Keys authenticate requests to the Nebula API. Treat them like passwords.
          </p>
        </div>
        <CreateKeyDialog
          open={createOpen}
          onOpenChange={setCreateOpen}
          onCreated={() => {
            qc.invalidateQueries({ queryKey: ["api-keys"] });
          }}
        />
      </div>

      {/* List */}
      <div className="overflow-hidden rounded-xl border border-border/60">
        <div className="grid grid-cols-[1.4fr_1fr_1fr_1fr_auto] gap-3 border-b border-border/60 bg-muted/30 px-4 py-2.5 text-xs font-medium uppercase tracking-wide text-foreground/50">
          <span>Name</span>
          <span>Key</span>
          <span className="hidden sm:block">Created</span>
          <span>Last used</span>
          <span className="sr-only">Actions</span>
        </div>

        <div className="divide-y divide-border/60">
          {isLoading ? (
            <div className="flex items-center justify-center gap-2 px-4 py-10 text-sm text-foreground/50">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading keys…
            </div>
          ) : keys.length === 0 ? (
            <EmptyState onCreate={() => setCreateOpen(true)} />
          ) : (
            keys.map((k) => (
              <KeyRow
                key={k.id}
                row={k}
                busy={isFetching}
                onRevoked={() => {
                  qc.invalidateQueries({ queryKey: ["api-keys"] });
                }}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function EmptyState({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-4 py-12 text-center">
      <div className="grid size-12 place-items-center rounded-full bg-brand-gradient-soft text-foreground/70">
        <KeyRound className="h-5 w-5" />
      </div>
      <div className="space-y-1">
        <p className="text-sm font-medium">No API keys yet</p>
        <p className="text-xs text-foreground/55">
          Create your first key to start using the Nebula API.
        </p>
      </div>
      <Button
        size="sm"
        onClick={onCreate}
        className="bg-brand-gradient text-white hover:opacity-90"
      >
        <Plus className="mr-1.5 h-3.5 w-3.5" /> Create API key
      </Button>
    </div>
  );
}

function KeyRow({
  row,
  onRevoked,
  busy,
}: {
  row: ApiKeyRow;
  onRevoked: () => void;
  busy: boolean;
}) {
  const [revoking, setRevoking] = useState(false);

  async function onRevoke() {
    setRevoking(true);
    try {
      const res = await fetch(`/api/api-keys/${row.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        throw new Error(data?.error ?? "Failed to revoke key");
      }
      toast.success("API key revoked", {
        description: `${row.name} can no longer be used.`,
      });
      onRevoked();
    } catch (err) {
      toast.error("Could not revoke key", {
        description: err instanceof Error ? err.message : "Try again later.",
      });
    } finally {
      setRevoking(false);
    }
  }

  return (
    <div className="grid grid-cols-[1.4fr_1fr_1fr_1fr_auto] items-center gap-3 px-4 py-3 text-sm transition-colors hover:bg-accent/30">
      <div className="min-w-0">
        <p className="truncate font-medium">{row.name}</p>
      </div>
      <div>
        <code className="rounded bg-muted/60 px-2 py-0.5 font-mono text-xs text-foreground/80">
          {maskPrefix(row.keyPrefix)}
        </code>
      </div>
      <div className="hidden items-center gap-1.5 text-xs text-foreground/55 sm:flex">
        <Calendar className="h-3 w-3" />
        {formatDate(row.createdAt)}
      </div>
      <div className="flex items-center gap-1.5 text-xs text-foreground/55">
        <Activity className="h-3 w-3" />
        {formatRelative(row.lastUsedAt)}
      </div>
      <div className="flex justify-end">
        <Button
          size="icon"
          variant="ghost"
          className="size-8 text-foreground/50 hover:text-destructive"
          aria-label={`Revoke ${row.name}`}
          onClick={onRevoke}
          disabled={revoking || busy}
        >
          {revoking ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Trash2 className="h-4 w-4" />
          )}
        </Button>
      </div>
    </div>
  );
}

function CreateKeyDialog({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onCreated: () => void;
}) {
  const [name, setName] = useState("");
  const [creating, setCreating] = useState(false);
  const [createdKey, setCreatedKey] = useState<{
    key: string;
    name: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  function reset() {
    setName("");
    setCreatedKey(null);
    setCopied(false);
    setCreating(false);
  }

  function handleOpenChange(v: boolean) {
    onOpenChange(v);
    if (!v) {
      // Reset on close (deferred so UI doesn't flicker during exit animation).
      setTimeout(reset, 150);
    }
  }

  async function onCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setCreating(true);
    try {
      const res = await fetch("/api/api-keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data?.key) {
        throw new Error(data?.error ?? "Failed to create key");
      }
      // POST /api/api-keys returns { key, apiKey: { id, name, prefix, createdAt } }.
      // `key` is the full secret shown ONCE; the rest is metadata.
      const keyName =
        data.apiKey?.name ?? data.name ?? name.trim();
      setCreatedKey({ key: data.key, name: keyName });
      onCreated();
      toast.success("API key created", {
        description: "Copy it now — you won't see it again.",
      });
    } catch (err) {
      toast.error("Could not create key", {
        description: err instanceof Error ? err.message : "Try again later.",
      });
    } finally {
      setCreating(false);
    }
  }

  async function copyKey() {
    if (!createdKey) return;
    try {
      await navigator.clipboard.writeText(createdKey.key);
      setCopied(true);
      toast.success("Copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Couldn't copy — select and copy manually.");
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button
          size="sm"
          className="bg-brand-gradient text-white hover:opacity-90"
        >
          <Plus className="mr-1.5 h-3.5 w-3.5" /> Create new key
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        {createdKey ? (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-emerald-400" />
                {createdKey.name}
              </DialogTitle>
              <DialogDescription>
                Copy your new API key now. You won&apos;t be able to see it again.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3">
              <div className="relative">
                <code className="block max-h-28 overflow-y-auto break-all rounded-lg border border-border/60 bg-muted/40 p-3 pr-10 font-mono text-xs text-foreground">
                  {createdKey.key}
                </code>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  onClick={copyKey}
                  className="absolute right-1.5 top-1.5 size-7"
                  aria-label="Copy key"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </Button>
              </div>

              <div className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>
                  Store this key securely. For your security, Nebula never stores
                  the full key — only a hashed version. If you lose it, you&apos;ll
                  need to revoke and create a new one.
                </span>
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                onClick={() => handleOpenChange(false)}
                className="bg-brand-gradient text-white hover:opacity-90"
              >
                {copied ? "Done" : "I've saved it"}
              </Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Create a new API key</DialogTitle>
              <DialogDescription>
                Give your key a descriptive name so you remember where it&apos;s used.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={onCreate} className="space-y-3">
              <div className="space-y-2">
                <Label htmlFor="key-name">Key name</Label>
                <Input
                  id="key-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Production server"
                  autoFocus
                  maxLength={60}
                  className="bg-background/50"
                />
                <p className="text-xs text-foreground/45">
                  Tip: use environment names like &quot;staging&quot; or
                  &quot;ci&quot; to keep keys organized.
                </p>
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => handleOpenChange(false)}
                  disabled={creating}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={!name.trim() || creating}
                  className="bg-brand-gradient text-white hover:opacity-90"
                >
                  {creating ? (
                    <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Plus className="mr-1.5 h-3.5 w-3.5" />
                  )}
                  Create key
                </Button>
              </DialogFooter>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
