"use client";

import { Topbar } from "@/components/app-shell/topbar";
import { GraphCanvas } from "./graph-canvas";
import { useActiveCompany } from "@/components/providers/active-company-context";

export default function KnowledgeGraphPage() {
  const { activeCompany } = useActiveCompany();

  return (
    <>
      <Topbar
        title={`Knowledge Graph · ${activeCompany?.name ?? "Northwind Data"}`}
        description={
          activeCompany
            ? "The account node and tech stack below reflect your Boardroom research — the rest is still the Northwind Data example"
            : "Everything connected to your #1 priority account — people, deals, funding, news, tech stack, one graph"
        }
      />
      <GraphCanvas />
    </>
  );
}
