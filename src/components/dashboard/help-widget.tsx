"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  MessageCircle,
  X,
  Send,
  BookOpen,
  Mail,
  ChevronRight,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

type Message = {
  id: string;
  role: "user" | "support";
  text: string;
  time: string;
};

const QUICK_LINKS = [
  { label: "Getting started guide", href: "/#", icon: BookOpen },
  { label: "API documentation", href: "/developers", icon: BookOpen },
  { label: "Billing & invoices", href: "/billing", icon: BookOpen },
  { label: "Contact support", href: "mailto:support@nebula.dev", icon: Mail },
];

const FAQ_RESPONSES: Record<string, string> = {
  "how do i": "You can get started by visiting the dashboard and following the onboarding checklist. Create a project, generate an API key, and you're ready to make your first API call!",
  "api key": "You can generate API keys from the Developers page (API & Keys in the sidebar). Click 'Create API key', give it a name, and copy the key immediately — it's only shown once.",
  "billing": "Billing is managed from the Billing page. You can upgrade, switch plans, or cancel anytime. We support Free, Pro ($29/mo), and Enterprise ($99/mo) plans.",
  "team": "Invite team members from the Team page. You can assign roles: Owner, Admin, Member, or Viewer. Each role has different permissions.",
  "project": "Projects help you organize API keys and track usage. Create one from the Projects page — each project gets its own slug and can be color-coded.",
  "export": "You can export your activity log and billing history as CSV files. Look for the 'Export CSV' button on those pages.",
  "theme": "Customize the appearance from Settings → Appearance. You can pick from 8 accent colors and switch between dark/light themes.",
};

function getFallbackResponse(text: string): string {
  const lower = text.toLowerCase();
  for (const [key, response] of Object.entries(FAQ_RESPONSES)) {
    if (lower.includes(key)) return response;
  }
  return "Thanks for your message! Our team will get back to you within 24 hours. In the meantime, you can check our documentation or the quick links below.";
}

function now() {
  return new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

export function HelpWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "support",
      text: "Hey! 👋 I'm Nebula's AI support assistant. Ask me anything about your dashboard, billing, API, or projects.",
      time: now(),
    },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);

  const handleSend = async () => {
    if (!input.trim() || typing) return;
    const userText = input.trim();
    const userMsg: Message = {
      id: `u-${Date.now()}`,
      role: "user",
      text: userText,
      time: now(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setTyping(true);

    try {
      // Build conversation history for the LLM (exclude the welcome message)
      const history = messages
        .filter((m) => m.id !== "welcome")
        .map((m) => ({
          role: m.role === "user" ? ("user" as const) : ("assistant" as const),
          content: m.text,
        }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userText, history }),
      });

      const data = await res.json();
      const responseText =
        data.response ?? getFallbackResponse(userText);

      setMessages((prev) => [
        ...prev,
        {
          id: `s-${Date.now()}`,
          role: "support",
          text: responseText,
          time: now(),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `s-${Date.now()}`,
          role: "support",
          text: getFallbackResponse(userText),
          time: now(),
        },
      ]);
    } finally {
      setTyping(false);
    }
  };

  return (
    <>
      {/* Floating button */}
      <AnimatePresence>
        {!open && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
            onClick={() => setOpen(true)}
            aria-label="Open help"
            className="fixed bottom-5 right-5 z-40 grid h-14 w-14 place-items-center rounded-full bg-brand-gradient text-white shadow-lg glow-brand-lg hover:scale-105 transition-transform"
          >
            <MessageCircle className="h-6 w-6" />
            <span className="absolute -right-0.5 -top-0.5 h-3.5 w-3.5 rounded-full border-2 border-background bg-emerald-400" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Support dialog */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            className="fixed bottom-5 right-5 z-50 flex h-[520px] w-[360px] max-w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-2xl border border-border/60 glass-strong shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border/50 bg-brand-gradient p-4 text-white">
              <div className="flex items-center gap-3">
                <div className="grid h-9 w-9 place-items-center rounded-full bg-white/20 backdrop-blur">
                  <MessageCircle className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold">Nebula Support</p>
                  <p className="flex items-center gap-1 text-[11px] text-white/80">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
                    Online · replies in ~24h
                  </p>
                </div>
              </div>
              <button
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="grid h-8 w-8 place-items-center rounded-lg text-white/80 transition-colors hover:bg-white/20 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Messages */}
            <ScrollArea className="flex-1 p-4">
              <div className="space-y-3">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={cn(
                      "flex",
                      msg.role === "user" ? "justify-end" : "justify-start"
                    )}
                  >
                    <div
                      className={cn(
                        "max-w-[80%] rounded-2xl px-3.5 py-2.5 text-sm",
                        msg.role === "user"
                          ? "bg-brand-gradient text-white rounded-br-sm"
                          : "bg-muted text-foreground rounded-bl-sm"
                      )}
                    >
                      <p>{msg.text}</p>
                      <p
                        className={cn(
                          "mt-1 text-[10px]",
                          msg.role === "user" ? "text-white/70" : "text-foreground/45"
                        )}
                      >
                        {msg.time}
                      </p>
                    </div>
                  </div>
                ))}
                {typing && (
                  <div className="flex justify-start">
                    <div className="rounded-2xl rounded-bl-sm bg-muted px-4 py-3">
                      <div className="flex gap-1">
                        {[0, 1, 2].map((i) => (
                          <span
                            key={i}
                            className="h-1.5 w-1.5 animate-bounce rounded-full bg-foreground/40"
                            style={{ animationDelay: `${i * 150}ms` }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>

            {/* Quick links */}
            <div className="border-t border-border/50 p-2">
              <div className="mb-2 flex gap-1.5 overflow-x-auto scrollbar-thin">
                {QUICK_LINKS.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="flex shrink-0 items-center gap-1.5 rounded-full border border-border/60 bg-background/40 px-2.5 py-1 text-[11px] text-foreground/65 transition-colors hover:bg-accent hover:text-foreground"
                  >
                    <link.icon className="h-3 w-3" />
                    {link.label}
                    <ChevronRight className="h-2.5 w-2.5" />
                  </a>
                ))}
              </div>
            </div>

            {/* Input */}
            <div className="flex items-center gap-2 border-t border-border/50 p-3">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="Type a message…"
                rows={1}
                className="min-h-[40px] max-h-[100px] resize-none border-border/60 bg-background/40 text-sm"
              />
              <Button
                size="icon"
                onClick={handleSend}
                disabled={!input.trim()}
                className="h-9 w-9 shrink-0 bg-brand-gradient"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
