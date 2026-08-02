"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { CompanySummary, RealCompanyData, DigitalTwinData, AccountProjection } from "@/lib/boardroom-types";

export type ActiveCompany = {
  name: string;
  summary: CompanySummary;
  real?: RealCompanyData;
  digitalTwin?: DigitalTwinData;
  accountProjection?: AccountProjection;
} | null;

const STORAGE_KEY = "revos_active_company";

const ActiveCompanyContext = createContext<{
  activeCompany: ActiveCompany;
  setActiveCompany: (company: ActiveCompany) => void;
} | null>(null);

/** Remembers whatever company was last researched live in the Boardroom, so
 *  Intelligence and Knowledge Graph can reflect it too — reusing the summary
 *  the Boardroom already fetched rather than making new model calls. */
export function ActiveCompanyProvider({ children }: { children: ReactNode }) {
  const [activeCompany, setActiveCompanyState] = useState<ActiveCompany>(null);

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    try {
      setActiveCompanyState(JSON.parse(raw));
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  function setActiveCompany(company: ActiveCompany) {
    setActiveCompanyState(company);
    if (company) localStorage.setItem(STORAGE_KEY, JSON.stringify(company));
    else localStorage.removeItem(STORAGE_KEY);
  }

  return (
    <ActiveCompanyContext.Provider value={{ activeCompany, setActiveCompany }}>
      {children}
    </ActiveCompanyContext.Provider>
  );
}

export function useActiveCompany() {
  const ctx = useContext(ActiveCompanyContext);
  if (!ctx) throw new Error("useActiveCompany must be used within ActiveCompanyProvider");
  return ctx;
}
