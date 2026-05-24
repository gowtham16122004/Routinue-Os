import { createContext, useContext, useEffect, useState, type ReactNode, useCallback } from "react";
import { DEFAULT_HABITS, loadHabits, saveHabits, loadMonth, saveMonth, getMonthInfo, type Habit, type MonthData } from "@/lib/habits";

export type ViewKey =
  | "dashboard" | "daily" | "ai-coach" | "deep-work" | "calendar" | "analytics"
  | "intelligence" | "momentum" | "burnout" | "focus-analytics" | "evolution"
  | "routines" | "templates" | "automations" | "focus-modes" | "suggestions"
  | "journal" | "reflections" | "mood" | "sleep" | "energy" | "settings";

interface OSState {
  view: ViewKey;
  setView: (v: ViewKey) => void;
  habits: Habit[];
  setHabits: (h: Habit[]) => void;
  data: MonthData;
  setData: (d: MonthData) => void;
  cmdOpen: boolean;
  setCmdOpen: (o: boolean) => void;
  focusMode: boolean;
  setFocusMode: (o: boolean) => void;
  rightPanel: boolean;
  setRightPanel: (o: boolean) => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (o: boolean) => void;
  mode: "operator" | "deep" | "recovery";
  setMode: (m: "operator" | "deep" | "recovery") => void;
}

const Ctx = createContext<OSState | null>(null);

export function OSProvider({ children }: { children: ReactNode }) {
  const info = getMonthInfo();
  const [view, setView] = useState<ViewKey>("dashboard");
  const [habits, setHabitsState] = useState<Habit[]>(DEFAULT_HABITS);
  const [data, setDataState] = useState<MonthData>({ cells: {}, meta: {} });
  const [cmdOpen, setCmdOpen] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [rightPanel, setRightPanel] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mode, setMode] = useState<"operator" | "deep" | "recovery">("operator");

  useEffect(() => {
    setHabitsState(loadHabits());
    setDataState(loadMonth(info.year, info.month));
  }, [info.year, info.month]);

  const setHabits = useCallback((h: Habit[]) => { setHabitsState(h); saveHabits(h); }, []);
  const setData = useCallback((d: MonthData) => {
    setDataState(d);
    saveMonth(info.year, info.month, d);
  }, [info.year, info.month]);

  return (
    <Ctx.Provider value={{
      view, setView, habits, setHabits, data, setData,
      cmdOpen, setCmdOpen, focusMode, setFocusMode,
      rightPanel, setRightPanel, sidebarCollapsed, setSidebarCollapsed,
      mode, setMode,
    }}>
      {children}
    </Ctx.Provider>
  );
}

export function useOS() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useOS must be used within OSProvider");
  return ctx;
}
