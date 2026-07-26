"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Plus,
  FolderKanban,
  MoreHorizontal,
  Trash2,
  Loader2,
  ArrowUpRight,
  ExternalLink,
  Pencil,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type Project = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  status: string;
  color: string;
  createdAt: string;
};

const COLOR_MAP: Record<string, string> = {
  indigo: "oklch(0.65 0.24 285)",
  purple: "oklch(0.7 0.2 330)",
  pink: "oklch(0.72 0.2 360)",
  emerald: "oklch(0.72 0.18 150)",
  amber: "oklch(0.75 0.18 80)",
  cyan: "oklch(0.7 0.18 200)",
  rose: "oklch(0.65 0.22 15)",
};

const COLORS = Object.keys(COLOR_MAP);

export function ProjectsManager({
  initialProjects,
  planLimit,
  currentPlan,
}: {
  initialProjects: Project[];
  planLimit: number;
  currentPlan: string;
}) {
  const [projects, setProjects] = useState(initialProjects);
  const [createOpen, setCreateOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const atLimit = planLimit > 0 && projects.length >= planLimit;

  const refresh = useCallback(async () => {
    const res = await fetch("/api/projects");
    if (res.ok) {
      const data = await res.json();
      setProjects(data.projects);
    }
  }, []);

  const handleCreate = async (data: {
    name: string;
    description: string;
    color: string;
  }) => {
    setLoading(true);
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (!res.ok) {
        toast.error(result.error ?? "Failed to create project.");
        return;
      }
      toast.success("Project created.");
      setCreateOpen(false);
      await refresh();
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/projects?id=${deleteId}`, { method: "DELETE" });
      if (!res.ok) {
        toast.error("Failed to delete project.");
        return;
      }
      toast.success("Project deleted.");
      setDeleteId(null);
      await refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
            Projects
          </h1>
          <p className="text-sm text-foreground/55">
            Organize your API keys, usage, and deployments per project.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {planLimit > 0 && (
            <Badge variant="outline" className="bg-card/40">
              {projects.length} / {planLimit === -1 ? "∞" : planLimit} projects
            </Badge>
          )}
          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <Button size="sm" disabled={atLimit} onClick={() => setCreateOpen(true)}>
              <Plus className="mr-1 h-3.5 w-3.5" /> New project
            </Button>
            <CreateProjectDialog
              onSubmit={handleCreate}
              loading={loading}
            />
          </Dialog>
        </div>
      </div>

      {/* Limit warning */}
      {atLimit && (
        <div className="flex items-center justify-between rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3">
          <div className="flex items-center gap-3">
            <FolderKanban className="h-5 w-5 text-amber-400" />
            <div>
              <p className="text-sm font-medium">Project limit reached</p>
              <p className="text-xs text-foreground/60">
                You&apos;ve used all {planLimit} projects on the {currentPlan} plan.
              </p>
            </div>
          </div>
          <Button asChild size="sm" variant="outline">
            <Link href="/billing">Upgrade</Link>
          </Button>
        </div>
      )}

      {/* Empty state */}
      {projects.length === 0 ? (
        <Card className="border-dashed border-border/60 bg-card/30">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-gradient-soft">
              <FolderKanban className="h-7 w-7 text-foreground/60" />
            </div>
            <h3 className="mt-4 text-base font-semibold">No projects yet</h3>
            <p className="mt-1 max-w-sm text-sm text-foreground/55">
              Create your first project to start organizing API keys, tracking
              usage, and managing deployments.
            </p>
            <Button
              className="mt-5"
              onClick={() => setCreateOpen(true)}
            >
              <Plus className="mr-1 h-4 w-4" /> Create project
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onDelete={() => setDeleteId(project.id)}
            />
          ))}
        </div>
      )}

      <AlertDialog open={!!deleteId} onOpenChange={(v) => !v && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this project?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the project and remove its association
              with any API keys. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function ProjectCard({
  project,
  onDelete,
}: {
  project: Project;
  onDelete: () => void;
}) {
  const color = COLOR_MAP[project.color] ?? COLOR_MAP.indigo;
  const created = new Date(project.createdAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <Card className="group card-hover-lift relative overflow-hidden border-border/60 bg-card/40 backdrop-blur hover:border-border hover:bg-card/70">
      <Link href={`/projects/${project.slug}`} className="absolute inset-0 z-0" aria-label={`Open ${project.name}`} />
      <div
        className="h-1 w-full"
        style={{ background: `linear-gradient(90deg, ${color}, ${color}40)` }}
      />
      <CardContent className="relative p-5">
        <div className="flex items-start justify-between">
          <Link href={`/projects/${project.slug}`} className="flex items-center gap-3 min-w-0">
            <div
              className="grid h-10 w-10 place-items-center rounded-xl text-white"
              style={{ backgroundColor: color }}
            >
              <FolderKanban className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h3 className="truncate text-sm font-semibold group-hover:text-foreground">{project.name}</h3>
              <p className="font-mono text-[11px] text-foreground/45">
                {project.slug}
              </p>
            </div>
          </Link>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                aria-label="Project options"
                className="relative z-10 grid h-7 w-7 place-items-center rounded-md text-foreground/40 opacity-0 transition-opacity hover:bg-accent hover:text-foreground group-hover:opacity-100"
              >
                <MoreHorizontal className="h-4 w-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild>
                <Link href={`/projects/${project.slug}`}>
                  <ExternalLink className="mr-2 h-4 w-4" /> Open
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href={`/projects/${project.slug}`}>
                  <Pencil className="mr-2 h-4 w-4" /> Edit
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={onDelete}
                className="text-destructive focus:text-destructive"
              >
                <Trash2 className="mr-2 h-4 w-4" /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {project.description ? (
          <p className="mt-3 line-clamp-2 text-sm text-foreground/60">
            {project.description}
          </p>
        ) : (
          <p className="mt-3 text-sm italic text-foreground/35">
            No description
          </p>
        )}

        <div className="mt-4 flex items-center justify-between">
          <Badge
            variant="outline"
            className={cn(
              "border-0 text-[10px]",
              project.status === "active" && "bg-emerald-500/15 text-emerald-400",
              project.status === "paused" && "bg-amber-500/15 text-amber-400",
              project.status === "archived" && "bg-muted text-foreground/50"
            )}
          >
            <span className="mr-1 h-1.5 w-1.5 rounded-full bg-current" />
            {project.status}
          </Badge>
          <span className="text-[11px] text-foreground/40">Created {created}</span>
        </div>
      </CardContent>
    </Card>
  );
}

function CreateProjectDialog({
  onSubmit,
  loading,
}: {
  onSubmit: (data: { name: string; description: string; color: string }) => void;
  loading: boolean;
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState("indigo");

  return (
    <DialogContent className="sm:max-w-md">
      <DialogHeader>
        <DialogTitle>Create a new project</DialogTitle>
        <DialogDescription>
          Projects help you organize API keys and track usage independently.
        </DialogDescription>
      </DialogHeader>
      <div className="space-y-4 py-2">
        <div className="space-y-1.5">
          <Label htmlFor="proj-name">Project name</Label>
          <Input
            id="proj-name"
            placeholder="My awesome app"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="proj-desc">Description (optional)</Label>
          <Textarea
            id="proj-desc"
            placeholder="What is this project for?"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label>Color</Label>
          <div className="flex flex-wrap gap-2">
            {COLORS.map((c) => (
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
                style={{ backgroundColor: COLOR_MAP[c] }}
                aria-label={c}
              />
            ))}
          </div>
        </div>
      </div>
      <DialogFooter>
        <Button
          type="button"
          onClick={() => onSubmit({ name, description, color })}
          disabled={!name.trim() || loading}
        >
          {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          Create project
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}
