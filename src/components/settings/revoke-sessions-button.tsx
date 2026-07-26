"use client";

import { useState } from "react";
import { Loader2, LogOut } from "lucide-react";
import { toast } from "sonner";
import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";

export function RevokeSessionsButton() {
  const [busy, setBusy] = useState(false);

  async function onRevoke() {
    setBusy(true);
    try {
      const res = await fetch("/api/user/revoke-sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        throw new Error(data?.error ?? "Failed to revoke sessions");
      }
      toast.success("Sessions revoked", {
        description: "Signing you out of all devices…",
      });
      // Sign the current session out too so the demo feels real.
      setTimeout(() => {
        signOut({ callbackUrl: "/login" });
      }, 800);
    } catch (err) {
      toast.error("Could not revoke sessions", {
        description: err instanceof Error ? err.message : "Try again later.",
      });
      setBusy(false);
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={onRevoke}
      disabled={busy}
      className="gap-1.5"
    >
      {busy ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : (
        <LogOut className="h-3.5 w-3.5" />
      )}
      Sign out all devices
    </Button>
  );
}
