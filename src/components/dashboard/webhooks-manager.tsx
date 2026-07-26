"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import {
  Webhook,
  Plus,
  Trash2,
  Copy,
  Check,
  Loader2,
  Send,
  Zap,
  Clock,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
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
import { cn } from "@/lib/utils";

type WebhookRow = {
  id: string;
  url: string;
  events: string[];
  active: boolean;
  lastFiredAt: string | null;
  lastStatus: number | null;
  createdAt: string;
};

const AVAILABLE_EVENTS = [
  "project.created",
  "project.updated",
  "project.deleted",
  "apikey.created",
  "apikey.revoked",
  "team.invited",
  "team.member_removed",
  "billing.upgraded",
  "billing.cancelled",
  "user.updated_profile",
];

export function WebhooksManager() {
  const [webhooks, setWebhooks] = useState<WebhookRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [testingId, setTestingId] = useState<string | null>(null);

  const refresh = async () => {
    try {
      const res = await fetch("/api/webhooks");
      if (res.ok) {
        const data = await res.json();
        setWebhooks(data.webhooks);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const handleToggle = async (id: string, active: boolean) => {
    await fetch(`/api/webhooks/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active }),
    });
    toast.success(`Webhook ${active ? "enabled" : "disabled"}.`);
    refresh();
  };

  const handleTest = async (id: string) => {
    setTestingId(id);
    try {
      const res = await fetch(`/api/webhooks/test?id=${id}`, { method: "POST" });
      const data = await res.json();
      if (data.ok) {
        toast.success(`Test sent — received ${data.status} ${data.statusText}.`);
      } else {
        toast.error(`Test failed: ${data.error ?? "unknown error"}`);
      }
      refresh();
    } finally {
      setTestingId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setSaving(true);
    await fetch(`/api/webhooks/${deleteId}`, { method: "DELETE" });
    toast.success("Webhook deleted.");
    setDeleteId(null);
    setSaving(false);
    refresh();
  };

  const handleCreate = async (url: string, events: string[]) => {
    setSaving(true);
    try {
      const res = await fetch("/api/webhooks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, events }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Failed to create webhook.");
        return;
      }
      toast.success("Webhook created. Copy your secret now — it won't be shown again.");
      setCreateOpen(false);
      refresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-foreground/55">
          Receive real-time HTTP events when things happen in your workspace.
        </p>
        <Button size="sm" onClick={() => setCreateOpen(true)}>
          <Plus className="mr-1 h-3.5 w-3.5" /> Add webhook
        </Button>
      </div>

      {webhooks.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border/60 bg-background/20 p-8 text-center">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-brand-gradient-soft">
            <Webhook className="h-6 w-6 text-foreground/50" />
          </div>
          <h3 className="mt-3 text-sm font-semibold">No webhooks yet</h3>
          <p className="mt-1 text-xs text-foreground/55">
            Add a webhook endpoint to receive event notifications.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {webhooks.map((w) => (
            <div
              key={w.id}
              className="rounded-xl border border-border/60 bg-background/30 p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        "h-2 w-2 shrink-0 rounded-full",
                        w.active ? "bg-emerald-400" : "bg-muted-foreground/40"
                      )}
                    />
                    <p className="truncate font-mono text-sm font-medium">{w.url}</p>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {w.events.slice(0, 4).map((e) => (
                      <Badge key={e} variant="outline" className="border-0 bg-muted/50 text-[10px] font-mono">
                        {e}
                      </Badge>
                    ))}
                    {w.events.length > 4 && (
                      <Badge variant="outline" className="border-0 bg-muted/50 text-[10px]">
                        +{w.events.length - 4}
                      </Badge>
                    )}
                  </div>
                  <div className="mt-2 flex items-center gap-3 text-[11px] text-foreground/45">
                    {w.lastFiredAt ? (
                      <span className="flex items-center gap-1">
                        {w.lastStatus && w.lastStatus >= 200 && w.lastStatus < 300 ? (
                          <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                        ) : w.lastStatus ? (
                          <XCircle className="h-3 w-3 text-red-400" />
                        ) : (
                          <Clock className="h-3 w-3" />
                        )}
                        Last fired {new Date(w.lastFiredAt).toLocaleDateString()}
                        {w.lastStatus ? ` · ${w.lastStatus}` : ""}
                      </span>
                    ) : (
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" /> Never fired
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Switch
                    checked={w.active}
                    onCheckedChange={(v) => handleToggle(w.id, v)}
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0"
                    onClick={() => handleTest(w.id)}
                    disabled={testingId === w.id}
                  >
                    {testingId === w.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Send className="h-3.5 w-3.5" />
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                    onClick={() => setDeleteId(w.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <CreateWebhookDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSubmit={handleCreate}
        loading={saving}
      />

      <AlertDialog open={!!deleteId} onOpenChange={(v) => !v && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this webhook?</AlertDialogTitle>
            <AlertDialogDescription>
              The endpoint will stop receiving events immediately.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function CreateWebhookDialog({
  open,
  onOpenChange,
  onSubmit,
  loading,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onSubmit: (url: string, events: string[]) => void;
  loading: boolean;
}) {
  const [url, setUrl] = useState("");
  const [selectedEvents, setSelectedEvents] = useState<string[]>([]);

  const toggleEvent = (event: string) => {
    setSelectedEvents((prev) =>
      prev.includes(event) ? prev.filter((e) => e !== event) : [...prev, event]
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add webhook endpoint</DialogTitle>
          <DialogDescription>
            We&apos;ll POST events to this URL with a signature header.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="webhook-url">Endpoint URL</Label>
            <Input
              id="webhook-url"
              type="url"
              placeholder="https://your-app.com/api/webhooks/nebula"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              autoFocus
            />
          </div>
          <div className="space-y-1.5">
            <Label>Events to subscribe</Label>
            <div className="flex flex-wrap gap-1.5">
              {AVAILABLE_EVENTS.map((event) => (
                <button
                  key={event}
                  type="button"
                  onClick={() => toggleEvent(event)}
                  className={cn(
                    "rounded-full border px-2.5 py-1 font-mono text-[11px] transition-all",
                    selectedEvents.includes(event)
                      ? "border-transparent bg-brand-gradient-soft text-foreground"
                      : "border-border/60 text-foreground/55 hover:bg-accent"
                  )}
                >
                  {event}
                </button>
              ))}
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={() => onSubmit(url, selectedEvents)}
            disabled={!url.trim() || selectedEvents.length === 0 || loading}
          >
            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Create webhook
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
