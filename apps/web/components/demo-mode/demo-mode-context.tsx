"use client";

import { createContext, useContext, useMemo, useState } from "react";

type DemoModeContextValue = {
  isOpen: boolean;
  open: () => void;
  close: () => void;
};

const DemoModeContext = createContext<DemoModeContextValue | null>(null);

export function DemoModeProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const value = useMemo(
    () => ({ isOpen, open: () => setIsOpen(true), close: () => setIsOpen(false) }),
    [isOpen]
  );
  return <DemoModeContext.Provider value={value}>{children}</DemoModeContext.Provider>;
}

/** Lets any button anywhere in the app (landing hero, in-app topbar) open the
 *  same single Demo Mode overlay instance rendered once at the root. */
export function useDemoMode() {
  const ctx = useContext(DemoModeContext);
  if (!ctx) throw new Error("useDemoMode must be used within DemoModeProvider");
  return ctx;
}
