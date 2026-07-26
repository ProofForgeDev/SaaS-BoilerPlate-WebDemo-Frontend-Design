"use client";

import { useState } from "react";
import { signOut } from "next-auth/react";
import { Trash2, Loader2, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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

export function DeleteAccountDialog({ email }: { email: string }) {
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState("");
  const [deleting, setDeleting] = useState(false);

  const confirmPhrase = email;
  const canConfirm = confirm.trim().toLowerCase() === confirmPhrase.toLowerCase();

  async function onDelete() {
    if (!canConfirm) return;
    setDeleting(true);
    try {
      const res = await fetch("/api/user", { method: "DELETE" });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        throw new Error(data?.error ?? "Failed to delete account");
      }
      toast.success("Account deleted", {
        description: "Sorry to see you go. Redirecting…",
      });
      // Sign out client-side, then push to landing.
      setTimeout(() => {
        signOut({ callbackUrl: "/", redirect: true });
      }, 600);
    } catch (err) {
      toast.error("Could not delete account", {
        description: err instanceof Error ? err.message : "Try again later.",
      });
      setDeleting(false);
    }
  }

  function onOpenChange(v: boolean) {
    setOpen(v);
    if (!v) {
      setConfirm("");
      setDeleting(false);
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogTrigger asChild>
        <Button variant="destructive" size="sm" className="gap-1.5">
          <Trash2 className="h-3.5 w-3.5" /> Delete account
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent className="sm:max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2 text-destructive">
            <AlertTriangle className="h-4 w-4" />
            Delete your account?
          </AlertDialogTitle>
          <AlertDialogDescription>
            This will permanently delete your account, subscription, API keys,
            sessions, and team memberships. <strong className="text-foreground">This action cannot be undone.</strong>
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="space-y-2">
          <Label htmlFor="confirm-delete" className="text-sm">
            Type{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
              {confirmPhrase}
            </code>{" "}
            to confirm
          </Label>
          <Input
            id="confirm-delete"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder={confirmPhrase}
            autoComplete="off"
            className="bg-background/50"
          />
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={(e) => {
              e.preventDefault();
              onDelete();
            }}
            disabled={!canConfirm || deleting}
            className="bg-destructive text-white hover:bg-destructive/90"
          >
            {deleting ? (
              <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
            ) : (
              <Trash2 className="mr-1.5 h-3.5 w-3.5" />
            )}
            Delete forever
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
