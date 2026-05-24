import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Brain, Calendar, Focus, ListChecks, Plus, Search, Settings, Sparkles, Sun, Timer, BarChart3, BookOpen } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useOS, type ViewKey } from "@/lib/os-store";

interface Action {
  icon: React.ElementType;
  label: string;
  hint: string;
  group: string;
  run: (os: ReturnType<typeof useOS>) => void;
}

const ACTIONS: Action[] = [
  { icon: Sun, label: "Open Daily OS", hint: "Today's checklist", group: "Navigate", run: o => o.setView("daily") },
  { icon: BarChart3, label: "Open Analytics", hint: "Trends and heatmap", group: "Navigate", run: o => o.setView("analytics") },
  { icon: Brain, label: "Open AI Coach", hint: "Behavioral insights", group: "Navigate", run: o => o.setView("ai-coach") },
  { icon: BookOpen, label: "Open Journal", hint: "Capture reflections", group: "Navigate", run: o => o.setView("journal") },
  { icon: Calendar, label: "Open Calendar", hint: "Month view", group: "Navigate", run: o => o.setView("calendar") },
  { icon: ListChecks, label: "Edit Routines", hint: "Manage habits", group: "Edit", run: o => o.setView("routines") },
  { icon: Settings, label: "Open Settings", hint: "Layouts · presets · modes", group: "System", run: o => o.setView("settings") },
  { icon: Focus, label: "Toggle Focus Mode", hint: "Cinematic deep work", group: "Focus", run: o => o.setFocusMode(!o.focusMode) },
  { icon: Timer, label: "Start Deep Work timer", hint: "Open context panel", group: "Focus", run: o => o.setRightPanel(true) },
  { icon: Sparkles, label: "Switch to Deep mode", hint: "Cognitive priority", group: "Mode", run: o => o.setMode("deep") },
  { icon: Sparkles, label: "Switch to Recovery mode", hint: "Lower intensity", group: "Mode", run: o => o.setMode("recovery") },
  { icon: Sparkles, label: "Switch to Operator mode", hint: "Balanced default", group: "Mode", run: o => o.setMode("operator") },
];

export function CommandPalette() {
  const os = useOS();
  const { cmdOpen, setCmdOpen } = os;
  const [query, setQuery] = useState("");
  const [idx, setIdx] = useState(0);

  useEffect(() => { if (!cmdOpen) { setQuery(""); setIdx(0); } }, [cmdOpen]);

  const filtered = useMemo(() => ACTIONS.filter(a =>
    a.label.toLowerCase().includes(query.toLowerCase()) ||
    a.hint.toLowerCase().includes(query.toLowerCase()) ||
    a.group.toLowerCase().includes(query.toLowerCase())
  ), [query]);

  useEffect(() => { if (idx >= filtered.length) setIdx(0); }, [filtered, idx]);

  useEffect(() => {
    if (!cmdOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCmdOpen(false);
      else if (e.key === "ArrowDown") { e.preventDefault(); setIdx(i => Math.min(filtered.length - 1, i + 1)); }
      else if (e.key === "ArrowUp") { e.preventDefault(); setIdx(i => Math.max(0, i - 1)); }
      else if (e.key === "Enter") {
        e.preventDefault();
        const a = filtered[idx];
        if (a) { a.run(os); setCmdOpen(false); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cmdOpen, filtered, idx, os, setCmdOpen]);

  return (
    <AnimatePresence>
      {cmdOpen && (
        <motion.div
          className="fixed inset-0 z-50 grid place-items-start pt-[14vh]"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        >
          <button onClick={() => setCmdOpen(false)} className="absolute inset-0 bg-black/55 backdrop-blur-md" aria-label="Close" />
          <motion.div
            initial={{ y: -10, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -8, opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative mx-4 w-full max-w-[620px] overflow-hidden rounded-2xl glass-strong ring-soft"
          >
            <div className="flex items-center gap-3 border-b border-border/50 px-4 py-3.5">
              <Search className="h-4 w-4 text-muted-foreground" />
              <input
                autoFocus
                value={query}
                onChange={(e) => { setQuery(e.target.value); setIdx(0); }}
                placeholder="Search commands, analytics, routines, AI insights…"
                className="flex-1 bg-transparent text-[14px] text-foreground outline-none placeholder:text-muted-foreground/70"
              />
              <kbd className="kbd">esc</kbd>
            </div>
            <div className="max-h-[55vh] overflow-y-auto p-1.5 scrollbar-thin">
              {filtered.length === 0 && (
                <div className="px-4 py-10 text-center text-sm text-muted-foreground">No matches</div>
              )}
              {filtered.map((a, i) => (
                <button
                  key={a.label}
                  onMouseEnter={() => setIdx(i)}
                  onClick={() => { a.run(os); setCmdOpen(false); }}
                  className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                    i === idx ? "bg-white/[0.05]" : "hover:bg-white/[0.03]"
                  }`}
                >
                  <div className={`grid h-8 w-8 place-items-center rounded-lg bg-white/[0.04] ring-1 ${
                    i === idx ? "ring-primary/40" : "ring-border/60"
                  }`}>
                    <a.icon className="h-4 w-4 text-primary/90" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] font-medium text-foreground">{a.label}</div>
                    <div className="text-[11px] text-muted-foreground">{a.hint}</div>
                  </div>
                  <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{a.group}</span>
                  <ArrowRight className={`h-3.5 w-3.5 text-muted-foreground transition-all ${
                    i === idx ? "translate-x-0 opacity-100" : "-translate-x-1 opacity-0"
                  }`} />
                </button>
              ))}
            </div>
            <div className="flex items-center justify-between border-t border-border/50 px-4 py-2.5 text-[10px] text-muted-foreground">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1"><kbd className="kbd">↑</kbd><kbd className="kbd">↓</kbd> navigate</span>
                <span className="flex items-center gap-1"><kbd className="kbd">⏎</kbd> run</span>
              </div>
              <span className="flex items-center gap-1.5">
                <Sparkles className="h-3 w-3 text-primary" />
                AI ready
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
