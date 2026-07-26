"use client";

import { useTheme } from "next-themes";
import { useAccent, ACCENT_PRESETS } from "@/lib/stores/accent";
import { useLocalStorage } from "@/lib/hooks/use-local-storage";
import { Moon, Sun, Monitor, Check, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export function AppearanceForm() {
  const { theme, setTheme } = useTheme();
  const { accent, setAccent } = useAccent();
  const [reduceMotion, setReduceMotion] = useLocalStorage("nebula-reduce-motion", false);
  const [compactMode, setCompactMode] = useLocalStorage("nebula-compact-mode", false);

  const themes = [
    { id: "dark", name: "Dark", icon: Moon, desc: "Default" },
    { id: "light", name: "Light", icon: Sun, desc: "Bright" },
  ];

  return (
    <div className="space-y-6">
      {/* Accent color */}
      <div className="space-y-3">
        <div>
          <Label className="text-sm font-medium">Accent color</Label>
          <p className="mt-0.5 text-xs text-foreground/55">
            Personalize the brand gradient across the entire app.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {ACCENT_PRESETS.map((preset) => {
            const isActive = accent === preset.id;
            return (
              <button
                key={preset.id}
                onClick={() => {
                  setAccent(preset.id);
                  toast.success(`Accent set to ${preset.name}.`);
                }}
                className={cn(
                  "group relative flex flex-col items-center gap-2 rounded-xl border p-3 transition-all",
                  isActive
                    ? "border-foreground/30 bg-accent/40"
                    : "border-border/50 hover:border-border hover:bg-accent/20"
                )}
              >
                {isActive && (
                  <span className="absolute right-2 top-2 grid h-4 w-4 place-items-center rounded-full bg-foreground text-background">
                    <Check className="h-2.5 w-2.5" />
                  </span>
                )}
                <div
                  className="h-8 w-8 rounded-full"
                  style={{
                    background: `linear-gradient(135deg, ${preset.colors[0]}, ${preset.colors[1]}, ${preset.colors[2]})`,
                  }}
                />
                <span className="text-xs font-medium">{preset.name}</span>
              </button>
            );
          })}
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="text-xs text-foreground/55"
          onClick={() => {
            setAccent("indigo");
            toast.success("Accent reset to Indigo.");
          }}
        >
          <RotateCcw className="mr-1.5 h-3 w-3" /> Reset to default
        </Button>
      </div>

      {/* Theme */}
      <div className="space-y-3 border-t border-border/50 pt-5">
        <div>
          <Label className="text-sm font-medium">Theme</Label>
          <p className="mt-0.5 text-xs text-foreground/55">
            Choose between dark and light mode.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {themes.map((t) => {
            const isActive = theme === t.id;
            return (
              <button
                key={t.id}
                onClick={() => {
                  setTheme(t.id);
                  // Sync theme to server preferences (fire-and-forget)
                  fetch("/api/preferences", {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ theme: t.id }),
                  }).catch(() => {});
                }}
                className={cn(
                  "group relative flex items-center gap-3 rounded-xl border p-4 transition-all",
                  isActive
                    ? "border-foreground/30 bg-accent/40"
                    : "border-border/50 hover:border-border hover:bg-accent/20"
                )}
              >
                <div
                  className={cn(
                    "grid h-10 w-10 place-items-center rounded-lg",
                    t.id === "dark"
                      ? "bg-[oklch(0.17_0.025_280)] text-foreground"
                      : "bg-[oklch(0.99_0.005_280)] text-[oklch(0.18_0.02_280)] border border-border"
                  )}
                >
                  <t.icon className="h-5 w-5" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-medium">{t.name}</p>
                  <p className="text-xs text-foreground/55">{t.desc}</p>
                </div>
                {isActive && (
                  <span className="absolute right-3 top-3 grid h-4 w-4 place-items-center rounded-full bg-foreground text-background">
                    <Check className="h-2.5 w-2.5" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Preferences */}
      <div className="space-y-3 border-t border-border/50 pt-5">
        <div>
          <Label className="text-sm font-medium">Preferences</Label>
          <p className="mt-0.5 text-xs text-foreground/55">
            Fine-tune your interface experience.
          </p>
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between rounded-lg border border-border/50 bg-background/30 p-3">
            <div className="flex items-center gap-3">
              <div className="grid h-9 w-9 place-items-center rounded-lg bg-brand-gradient-soft">
                <Monitor className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-medium">Reduce motion</p>
                <p className="text-xs text-foreground/55">
                  Minimize animations and transitions.
                </p>
              </div>
            </div>
            <Switch
              checked={reduceMotion}
              onCheckedChange={(v) => {
                setReduceMotion(v);
                toast.success(`Motion ${v ? "reduced" : "enabled"}.`);
                // Sync to server (fire-and-forget)
                fetch("/api/preferences", {
                  method: "PATCH",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ reduceMotion: v }),
                }).catch(() => {});
              }}
            />
          </div>
          <div className="flex items-center justify-between rounded-lg border border-border/50 bg-background/30 p-3">
            <div className="flex items-center gap-3">
              <div className="grid h-9 w-9 place-items-center rounded-lg bg-brand-gradient-soft">
                <Monitor className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-medium">Compact mode</p>
                <p className="text-xs text-foreground/55">
                  Tighter spacing for information-dense layouts.
                </p>
              </div>
            </div>
            <Switch
              checked={compactMode}
              onCheckedChange={(v) => {
                setCompactMode(v);
                toast.success(`Compact mode ${v ? "on" : "off"}.`);
                // Sync to server (fire-and-forget)
                fetch("/api/preferences", {
                  method: "PATCH",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ compactMode: v }),
                }).catch(() => {});
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
