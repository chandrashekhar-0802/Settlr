"use client";

/**
 * Visitor state: relocation profile, saved items, comparison tray, plan choices, checklist, inquiries.
 * Settlr has no accounts, so everything lives in this browser's localStorage (per device, no login needed).
 */
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { defaultChecklist } from "./checklist";
import type { Choices } from "./plan";
import type { ChecklistItem, Inquiry, Need, RelocationProfile } from "./types";

export type State = {
  profile: RelocationProfile | null;
  saved: string[];
  compare: string[];
  choices: Choices;
  checklist: ChecklistItem[] | null;
  inquiries: Inquiry[];
};

const EMPTY: State = { profile: null, saved: [], compare: [], choices: {}, checklist: null, inquiries: [] };
const KEY = "settlr:v1";
export const MAX_COMPARE = 4;

/** A profile always has a checklist; regenerate defaults if one is missing. */
const withChecklist = (s: State): State => (s.profile && !s.checklist ? { ...s, checklist: defaultChecklist(s.profile.moveDate) } : s);

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    return withChecklist(raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY);
  } catch {
    return EMPTY;
  }
}

type Ctx = {
  state: State;
  ready: boolean;
  /** True when listings come from the live database (Supabase configured); false = bundled demo data. */
  connected: boolean;
  setProfile: (p: RelocationProfile) => void;
  toggleSave: (id: string) => void;
  toggleCompare: (id: string) => boolean;
  clearCompare: () => void;
  choose: (slot: Need, id: string | "none" | null) => void;
  setChecklist: (fn: (items: ChecklistItem[]) => ChecklistItem[]) => void;
  addInquiry: (i: Inquiry) => void;
  reset: () => void;
};

const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ connected, children }: { connected: boolean; children: ReactNode }) {
  const [state, setState] = useState<State>(EMPTY);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydration from browser storage
    setState(load());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* storage full or blocked: state still works for this session */
    }
  }, [state, ready]);

  const api = useMemo<Ctx>(
    () => ({
      state,
      ready,
      connected,
      setProfile: (p) => setState((s) => ({ ...s, profile: p, checklist: s.checklist ?? defaultChecklist(p.moveDate) })),
      toggleSave: (id) => setState((s) => ({ ...s, saved: s.saved.includes(id) ? s.saved.filter((x) => x !== id) : [...s.saved, id] })),
      toggleCompare: (id) => {
        if (!state.compare.includes(id) && state.compare.length >= MAX_COMPARE) return false;
        setState((s) => ({ ...s, compare: s.compare.includes(id) ? s.compare.filter((x) => x !== id) : [...s.compare, id] }));
        return true;
      },
      clearCompare: () => setState((s) => ({ ...s, compare: [] })),
      choose: (slot, id) =>
        setState((s) => {
          const choices = { ...s.choices };
          if (id == null) delete choices[slot];
          else choices[slot] = id;
          return { ...s, choices };
        }),
      setChecklist: (fn) => setState((s) => ({ ...s, checklist: fn(s.checklist ?? []) })),
      addInquiry: (i) => setState((s) => ({ ...s, inquiries: [i, ...s.inquiries] })),
      reset: () => {
        setState(EMPTY);
        try {
          localStorage.removeItem(KEY);
        } catch {}
      },
    }),
    [state, ready, connected],
  );

  return <StoreCtx.Provider value={api}>{children}</StoreCtx.Provider>;
}

export function useSettlr() {
  const ctx = useContext(StoreCtx);
  if (!ctx) throw new Error("useSettlr outside StoreProvider");
  return ctx;
}
