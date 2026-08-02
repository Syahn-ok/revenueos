"use client";

import { TooltipProvider } from "@/components/ui/tooltip";
import { LenisProvider } from "@/components/providers/lenis-provider";
import { Preloader } from "@/components/fx/preloader";
import { DemoModeProvider } from "@/components/demo-mode/demo-mode-context";
import { DemoModeOverlay } from "@/components/demo-mode/demo-mode-overlay";
import { CommandPaletteProvider } from "@/components/command-palette/command-palette-context";
import { CommandPalette } from "@/components/command-palette/command-palette";
import { ActiveCompanyProvider } from "@/components/providers/active-company-context";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <LenisProvider>
      <TooltipProvider delayDuration={150}>
        <DemoModeProvider>
          <ActiveCompanyProvider>
            <CommandPaletteProvider>
              <Preloader />
              {children}
              <DemoModeOverlay />
              <CommandPalette />
            </CommandPaletteProvider>
          </ActiveCompanyProvider>
        </DemoModeProvider>
      </TooltipProvider>
    </LenisProvider>
  );
}
