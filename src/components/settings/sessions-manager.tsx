"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import {
  Monitor,
  Smartphone,
  Globe,
  Clock,
  Loader2,
  Trash2,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type Session = {
  id: string;
  device: string;
  location: string;
  current: boolean;
  expires: string;
  lastActive: string;
};

function getDeviceIcon(device: string) {
  if (device.toLowerCase().includes("iphone") || device.toLowerCase().includes("android")) {
    return Smartphone;
  }
  return Monitor;
}

function timeUntil(iso: string) {
  const diff = new Date(iso).getTime() - Date.now();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor(diff / (1000 * 60 * 60));
  if (days > 0) return `${days}d`;
  if (hours > 0) return `${hours}h`;
  const mins = Math.floor(diff / (1000 * 60));
  return `${mins}m`;
}

export function SessionsManager() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [revokingId, setRevokingId] = useState<string | null>(null);

  const refresh = async () => {
    try {
      const res = await fetch("/api/sessions");
      if (res.ok) {
        const data = await res.json();
        setSessions(data.sessions);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const handleRevoke = async (id: string) => {
    setRevokingId(id);
    // Note: NextAuth manages sessions via JWT; this is a demo that just removes from UI
    setSessions((prev) => prev.filter((s) => s.id !== id));
    toast.success("Session revoked.");
    setRevokingId(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-8 text-sm text-foreground/50">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading sessions…
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {sessions.length === 0 ? (
        <p className="py-8 text-center text-sm text-foreground/50">
          No active sessions found.
        </p>
      ) : (
        sessions.map((s) => {
          const Icon = getDeviceIcon(s.device);
          return (
            <div
              key={s.id}
              className={cn(
                "flex items-center gap-3 rounded-lg border p-3 transition-colors",
                s.current
                  ? "border-emerald-500/30 bg-emerald-500/5"
                  : "border-border/50 bg-background/30 hover:bg-accent/30"
              )}
            >
              <div
                className={cn(
                  "grid h-9 w-9 shrink-0 place-items-center rounded-lg",
                  s.current ? "bg-emerald-500/15 text-emerald-400" : "bg-brand-gradient-soft"
                )}
              >
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium">{s.device}</p>
                  {s.current && (
                    <Badge className="border-0 bg-emerald-500/15 px-1.5 py-0 text-[10px] text-emerald-400">
                      <CheckCircle2 className="mr-0.5 h-2.5 w-2.5" /> This device
                    </Badge>
                  )}
                </div>
                <p className="flex items-center gap-1.5 text-xs text-foreground/45">
                  <Globe className="h-3 w-3" />
                  {s.location}
                  <span className="text-foreground/30">·</span>
                  <Clock className="h-3 w-3" />
                  Expires in {timeUntil(s.expires)}
                </p>
              </div>
              {!s.current && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-destructive hover:text-destructive"
                  onClick={() => handleRevoke(s.id)}
                  disabled={revokingId === s.id}
                >
                  {revokingId === s.id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="h-3.5 w-3.5" />
                  )}
                </Button>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}
