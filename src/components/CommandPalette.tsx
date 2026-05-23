import { AnimatePresence, motion } from "framer-motion";
import { Sparkles, Plus, Calendar, Focus, Settings, Timer, Brain, Search, ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";

interface Props {
  open: boolean;
  onClose: () => void;
}

const ACTIONS = [
  { icon: Brain, label: "Ask AI coach", hint: "Insight on today's pattern", group: "AI" },
  { icon: Sparkles, label: "Generate smarter routine", hint: "Suggest 3 optimizations", group: "AI" },
  { icon: Timer, label: "Start deep work timer", hint: "90 min focus block", group: "Focus" },
  { icon: Focus, label: "Enter focus mode", hint: "Dim non-essential UI", group: "Focus" },
  { icon: Plus, label: "Add habit", hint: "Custom row + category", group: "Edit" },
  { icon: Calendar, label: "Switch month", hint: "Jump to any month", group: "Navigate" },
  { icon: Settings, label: "Open settings", hint: "Layouts · presets · modes", group: "System" },
];

export function CommandPalette({ open, onClose }: Props) {
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!open) setQuery("");
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const filtered = ACTIONS.filter((a) =>
    a.label.toLowerCase().includes(query.toLowerCase()) ||
    a.hint.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 grid place-items-start pt-[14vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <button
            onClick={onClose}
            className="absolute inset-0 bg-black/50 backdrop-blur-md"
            aria-label="Close command palette"
          />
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
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search actions, habits, insights…"
                className="flex-1 bg-transparent text-[14px] text-foreground outline-none placeholder:text-muted-foreground/70"
              />
              <kbd className="kbd">esc</kbd>
            </div>
            <div className="max-h-[55vh] overflow-y-auto p-1.5 scrollbar-thin">
              {filtered.length === 0 && (
                <div className="px-4 py-10 text-center text-sm text-muted-foreground">No matches</div>
              )}
              {filtered.map((a, i) => (
                <motion.button
                  key={a.label}
                  initial={{ opacity: 0, x: -4 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.02 }}
                  onClick={onClose}
                  className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-white/[0.04]"
                >
                  <div className="grid h-8 w-8 place-items-center rounded-lg bg-white/[0.04] ring-1 ring-border/60 group-hover:ring-primary/40">
                    <a.icon className="h-4 w-4 text-primary/90" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] font-medium text-foreground">{a.label}</div>
                    <div className="text-[11px] text-muted-foreground">{a.hint}</div>
                  </div>
                  <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{a.group}</span>
                  <ArrowRight className="h-3.5 w-3.5 -translate-x-1 text-muted-foreground opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
                </motion.button>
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
