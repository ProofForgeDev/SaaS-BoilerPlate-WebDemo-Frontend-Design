"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Users,
  UserPlus,
  Crown,
  Shield,
  Trash2,
  Loader2,
  Mail,
  Clock,
  Send,
  AlertTriangle,
  Settings2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type TeamMember = {
  id: string;
  userId: string;
  role: "owner" | "admin" | "member" | "viewer";
  joinedAt: string;
  name: string | null;
  email: string;
  image?: string | null;
};

export type TeamInfo = {
  id: string;
  name: string;
  slug: string;
  plan: string;
  ownerId: string;
};

const ROLE_OPTIONS = [
  { value: "admin", label: "Admin" },
  { value: "member", label: "Member" },
  { value: "viewer", label: "Viewer" },
] as const;

const PENDING_INVITES = [
  { email: "designer@nebula.dev", role: "member" as const, sentAt: "2 hours ago" },
  { email: "ops@loopcrm.io", role: "admin" as const, sentAt: "1 day ago" },
];

function roleBadgeClass(role: TeamMember["role"]) {
  switch (role) {
    case "owner":
      return "bg-brand-gradient-soft text-foreground border-border/60";
    case "admin":
      return "bg-[oklch(0.7_0.18_200/0.15)] text-[oklch(0.78_0.15_200)] border-border/60";
    case "viewer":
      return "bg-muted/60 text-muted-foreground border-border/60";
    default:
      return "bg-secondary text-secondary-foreground border-border/60";
  }
}

function initials(name: string | null) {
  if (!name) return "?";
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase() ?? "")
    .join("") || "?";
}

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return iso;
  }
}

export function TeamManager({
  team,
  members,
  currentUserId,
}: {
  team: TeamInfo;
  members: TeamMember[];
  currentUserId: string;
}) {
  const router = useRouter();
  const me = members.find((m) => m.userId === currentUserId);
  const canManage = me?.role === "owner" || me?.role === "admin";

  const [inviteOpen, setInviteOpen] = React.useState(false);
  const [editNameOpen, setEditNameOpen] = React.useState(false);
  const [editingName, setEditingName] = React.useState(team.name);

  async function handleInvite(values: { email: string; role: string }) {
    const t = toast.loading("Sending invitation…");
    try {
      const res = await fetch("/api/team/invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message ?? data.error ?? "Failed to invite", { id: t });
        return;
      }
      toast.success(`Invited ${values.email} as ${values.role}`, { id: t });
      setInviteOpen(false);
      router.refresh();
    } catch {
      toast.error("Network error — please try again.", { id: t });
    }
  }

  async function handleRoleChange(member: TeamMember, newRole: string) {
    if (newRole === member.role) return;
    const t = toast.loading(`Updating ${member.name ?? member.email}'s role…`);
    try {
      const res = await fetch(`/api/team/members/${member.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: newRole }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message ?? data.error ?? "Failed to update role", { id: t });
        return;
      }
      toast.success(`${member.name ?? member.email} is now ${newRole}`, { id: t });
      router.refresh();
    } catch {
      toast.error("Network error — please try again.", { id: t });
    }
  }

  async function handleRemove(member: TeamMember) {
    const t = toast.loading(`Removing ${member.name ?? member.email}…`);
    try {
      const res = await fetch(`/api/team/members/${member.id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.message ?? data.error ?? "Failed to remove member", { id: t });
        return;
      }
      toast.success(`Removed ${member.name ?? member.email}`, { id: t });
      router.refresh();
    } catch {
      toast.error("Network error — please try again.", { id: t });
    }
  }

  async function handleSaveName() {
    if (!editingName.trim() || editingName.trim() === team.name) {
      setEditNameOpen(false);
      return;
    }
    const t = toast.loading("Saving team name…");
    try {
      const res = await fetch("/api/team", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: editingName.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.message ?? data.error ?? "Failed to update team", { id: t });
        return;
      }
      toast.success("Team name updated", { id: t });
      setEditNameOpen(false);
      router.refresh();
    } catch {
      toast.error("Network error — please try again.", { id: t });
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
              {team.name}
            </h1>
            <Badge className={cn("border", roleBadgeClass("owner"))}>
              {team.plan.toUpperCase()}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-foreground/55">
            <Users className="mr-1 inline h-3.5 w-3.5 align-text-bottom" />
            {members.length} {members.length === 1 ? "member" : "members"} ·{" "}
            <span className="font-mono text-xs">{team.slug}</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setEditNameOpen(true)}>
            <Settings2 className="mr-1.5 h-3.5 w-3.5" /> Rename
          </Button>
          {canManage && (
            <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
              <DialogTrigger asChild>
                <Button size="sm">
                  <UserPlus className="mr-1.5 h-3.5 w-3.5" /> Invite members
                </Button>
              </DialogTrigger>
              <InviteDialogBody onSubmit={handleInvite} />
            </Dialog>
          )}
        </div>
      </div>

      {/* Members card */}
      <Card className="border-border/60 bg-card/40 backdrop-blur">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <div>
            <CardTitle className="text-base">Members</CardTitle>
            <CardDescription className="text-xs">
              People with access to this workspace.
            </CardDescription>
          </div>
          <Badge variant="outline" className="bg-card/60">
            {members.length} total
          </Badge>
        </CardHeader>
        <CardContent className="p-0">
          <div className="max-h-96 overflow-y-auto scrollbar-thin">
            <Table>
              <TableHeader className="sticky top-0 z-10 bg-card/95 backdrop-blur">
                <TableRow className="border-border/60 hover:bg-transparent">
                  <TableHead className="pl-6">Member</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead className="pr-6 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {members.map((m) => (
                  <TableRow key={m.id} className="border-border/40">
                    <TableCell className="pl-6">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9 border border-border/60">
                          <AvatarFallback className="bg-brand-gradient-soft text-xs font-semibold text-foreground">
                            {initials(m.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <p className="truncate text-sm font-medium">
                              {m.name ?? m.email}
                            </p>
                            {m.userId === currentUserId && (
                              <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                                You
                              </span>
                            )}
                          </div>
                          <p className="truncate text-xs text-foreground/55">{m.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={cn(
                          "border font-medium capitalize",
                          roleBadgeClass(m.role)
                        )}
                      >
                        {m.role === "owner" && <Crown className="mr-1 h-3 w-3" />}
                        {m.role === "admin" && <Shield className="mr-1 h-3 w-3" />}
                        {m.role}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-foreground/55">
                      {formatDate(m.joinedAt)}
                    </TableCell>
                    <TableCell className="pr-6">
                      <div className="flex items-center justify-end gap-2">
                        {canManage && m.role !== "owner" && m.userId !== currentUserId ? (
                          <>
                            <Select
                              value={m.role}
                              onValueChange={(v) => handleRoleChange(m, v)}
                            >
                              <SelectTrigger size="sm" className="h-8 w-[110px] text-xs">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {ROLE_OPTIONS.map((r) => (
                                  <SelectItem key={r.value} value={r.value} className="text-xs">
                                    {r.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 text-muted-foreground hover:text-destructive"
                                  aria-label="Remove member"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Remove member?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    This will revoke <strong>{m.name ?? m.email}</strong>&apos;s
                                    access to <strong>{team.name}</strong>. They can be re-invited
                                    later.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                    onClick={() => handleRemove(m)}
                                  >
                                    Remove
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </>
                        ) : (
                          <span className="text-xs text-foreground/40">
                            {m.role === "owner" ? "Owner" : "—"}
                          </span>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Pending invitations (cosmetic) */}
      <Card className="border-border/60 bg-card/40 backdrop-blur">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Clock className="h-4 w-4 text-foreground/60" />
            Pending invitations
          </CardTitle>
          <CardDescription className="text-xs">
            Invitations waiting to be accepted.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          {PENDING_INVITES.map((inv) => (
            <div
              key={inv.email}
              className="flex items-center justify-between rounded-lg border border-border/50 bg-background/40 px-3 py-2"
            >
              <div className="flex items-center gap-3">
                <div className="grid h-8 w-8 place-items-center rounded-full bg-muted">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-sm font-medium">{inv.email}</p>
                  <p className="text-xs text-foreground/55">
                    Invited as <span className="capitalize">{inv.role}</span> · {inv.sentAt}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 text-xs"
                  onClick={() => toast.success(`Invitation resent to ${inv.email}`)}
                >
                  <Send className="mr-1 h-3 w-3" /> Resend
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 text-xs text-muted-foreground hover:text-destructive"
                  onClick={() => toast.success(`Invitation to ${inv.email} revoked`)}
                >
                  Revoke
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Team settings */}
      <Card className="border-border/60 bg-card/40 backdrop-blur">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Team settings</CardTitle>
          <CardDescription className="text-xs">
            Manage team name, defaults, and danger zone.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-1.5">
              <Label className="text-xs text-foreground/60">Team name</Label>
              <div className="flex items-center gap-2">
                <Input
                  value={editingName}
                  onChange={(e) => setEditingName(e.target.value)}
                  className="h-9 max-w-xs"
                />
                <Button size="sm" onClick={handleSaveName}>
                  Save
                </Button>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-foreground/60">Default role for new members</Label>
              <Select defaultValue="member">
                <SelectTrigger size="sm" className="h-9 w-[160px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ROLE_OPTIONS.map((r) => (
                    <SelectItem key={r.value} value={r.value}>
                      {r.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="rounded-lg border border-border/60 bg-background/40 p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-medium">Transfer ownership</p>
                <p className="text-xs text-foreground/55">
                  Hand this workspace over to another owner. Cosmetic in this demo.
                </p>
              </div>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="outline" size="sm">
                    Transfer
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Transfer ownership?</AlertDialogTitle>
                    <AlertDialogDescription>
                      You&apos;ll be downgraded to admin. This action cannot be undone in
                      production.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() =>
                        toast.info("Ownership transfer is disabled in the demo.")
                      }
                    >
                      Confirm transfer
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>

          <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 h-5 w-5 text-destructive" />
                <div>
                  <p className="text-sm font-medium text-destructive">Delete team</p>
                  <p className="text-xs text-foreground/60">
                    Permanently remove this team and revoke all member access.
                  </p>
                </div>
              </div>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" size="sm">
                    <Trash2 className="mr-1.5 h-3.5 w-3.5" /> Delete team
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete this team?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This is a destructive action. All members will lose access immediately.
                      Disabled in the demo build.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      onClick={() =>
                        toast.info("Team deletion is disabled in the demo.")
                      }
                    >
                      I understand, delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Rename dialog (also accessible via header button) */}
      <Dialog open={editNameOpen} onOpenChange={setEditNameOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Rename team</DialogTitle>
            <DialogDescription>
              Pick a new name for your workspace.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="team-name">Team name</Label>
            <Input
              id="team-name"
              value={editingName}
              onChange={(e) => setEditingName(e.target.value)}
              placeholder="My workspace"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditNameOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveName}>Save changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function InviteDialogBody({
  onSubmit,
}: {
  onSubmit: (values: { email: string; role: string }) => Promise<void>;
}) {
  const [email, setEmail] = React.useState("");
  const [role, setRole] = React.useState("member");
  const [submitting, setSubmitting] = React.useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    await onSubmit({ email: email.trim(), role });
    setSubmitting(false);
    setEmail("");
    setRole("member");
  }

  return (
    <DialogContent className="sm:max-w-md">
      <DialogHeader>
        <DialogTitle>Invite a member</DialogTitle>
        <DialogDescription>
          They&apos;ll get access to this workspace with the role you pick.
        </DialogDescription>
      </DialogHeader>
      <form onSubmit={submit} className="space-y-3">
        <div className="space-y-2">
          <Label htmlFor="invite-email">Email</Label>
          <Input
            id="invite-email"
            type="email"
            placeholder="teammate@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="invite-role">Role</Label>
          <Select value={role} onValueChange={setRole}>
            <SelectTrigger id="invite-role" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ROLE_OPTIONS.map((r) => (
                <SelectItem key={r.value} value={r.value}>
                  {r.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <DialogFooter>
          <Button type="submit" disabled={submitting || !email.trim()}>
            {submitting ? (
              <>
                <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> Sending…
              </>
            ) : (
              <>
                <UserPlus className="mr-1.5 h-3.5 w-3.5" /> Send invite
              </>
            )}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}
