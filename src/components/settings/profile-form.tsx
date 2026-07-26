"use client";

import { useState } from "react";
import { Loader2, Save, User } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

function initialsFrom(name?: string | null, email?: string) {
  const base = (name || email || "?").trim();
  return base
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function ProfileForm({
  user,
}: {
  user: {
    name?: string | null;
    email: string;
    emailVerified?: Date | null;
  };
}) {
  const [name, setName] = useState(user.name ?? "");
  const [saving, setSaving] = useState(false);

  const dirty = name.trim() !== (user.name ?? "") && name.trim().length > 0;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!dirty) return;
    setSaving(true);
    try {
      const res = await fetch("/api/user", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        throw new Error(data?.error ?? "Failed to save");
      }
      // Mutate the baseline so `dirty` resets.
      user.name = data.user.name;
      setName(data.user.name);
      toast.success("Profile updated", {
        description: "Your name has been saved.",
      });
    } catch (err) {
      toast.error("Could not save", {
        description: err instanceof Error ? err.message : "Try again later.",
      });
    } finally {
      setSaving(false);
    }
  }

  const verified = !!user.emailVerified;

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {/* Avatar preview */}
      <div className="flex items-center gap-4">
        <Avatar className="size-16">
          <AvatarFallback className="bg-brand-gradient text-lg font-semibold text-white">
            {initialsFrom(name, user.email)}
          </AvatarFallback>
        </Avatar>
        <div className="space-y-0.5">
          <p className="text-sm font-medium">Avatar</p>
          <p className="text-xs text-foreground/55">
            We use your initials. Image uploads are coming soon.
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="name">Full name</Label>
          <div className="relative">
            <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/40" />
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="bg-background/50 pl-9"
              maxLength={80}
              autoComplete="name"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <div className="relative">
            <Input
              id="email"
              value={user.email}
              readOnly
              disabled
              className="bg-muted/40 pl-3 text-foreground/70"
            />
            {verified && (
              <Badge
                variant="secondary"
                className="absolute right-2 top-1/2 -translate-y-1/2 gap-1 bg-emerald-500/15 text-emerald-300"
              >
                <span className="size-1.5 rounded-full bg-emerald-400" />
                Verified
              </Badge>
            )}
          </div>
          <p className="text-xs text-foreground/45">
            Email changes are not supported in the demo.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 border-t border-border/60 pt-4">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={!dirty || saving}
          onClick={() => setName(user.name ?? "")}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          size="sm"
          disabled={!dirty || saving}
          className={cn(
            "bg-brand-gradient text-white hover:opacity-90",
            !dirty && "opacity-60"
          )}
        >
          {saving ? (
            <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
          ) : (
            <Save className="mr-1.5 h-3.5 w-3.5" />
          )}
          Save changes
        </Button>
      </div>
    </form>
  );
}
