"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, Search, Command, Sparkles } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useDemoMode } from "@/components/demo-mode/demo-mode-context";
import { useCommandPalette } from "@/components/command-palette/command-palette-context";
import { useSupabaseUser } from "@/hooks/use-supabase-user";
import { createClient } from "@/lib/supabase/client";
import { MobileNav } from "./mobile-nav";

function initialsFor(email: string) {
  return email.slice(0, 2).toUpperCase();
}

export function Topbar({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  const { open } = useDemoMode();
  const { open: openPalette } = useCommandPalette();
  const { user, configured } = useSupabaseUser();
  const router = useRouter();

  async function handleSignOut() {
    const supabase = createClient();
    await supabase?.auth.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-white/[0.06] bg-background/60 px-4 py-4 backdrop-blur-xl sm:px-6 lg:pl-8">
      <div className="flex items-center gap-3">
        <MobileNav />
        <div>
          <h1 className="text-lg font-semibold tracking-tight">{title}</h1>
          {description && (
            <p className="hidden text-sm text-muted-foreground sm:block">{description}</p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3">
        {actions}
        <Button
          size="sm"
          variant="outline"
          onClick={open}
          className="hidden gap-1.5 border-violet/30 text-violet hover:bg-violet/10 hover:text-violet sm:flex"
        >
          <Sparkles className="h-3.5 w-3.5" /> Demo Mode
        </Button>
        <button
          onClick={openPalette}
          className="glass hidden items-center gap-2 rounded-full px-3.5 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground md:flex"
        >
          <Search className="h-3.5 w-3.5" />
          <span>Search accounts, agents, signals…</span>
          <kbd className="ml-6 flex items-center gap-0.5 rounded border border-white/10 bg-white/5 px-1.5 py-0.5 text-[10px] text-muted-foreground">
            <Command className="h-2.5 w-2.5" />K
          </kbd>
        </button>

        <button className="relative flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-muted-foreground transition-colors hover:text-foreground">
          <Bell className="h-4 w-4" />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-cyan" />
        </button>

        {user ? (
          <DropdownMenu>
            <DropdownMenuTrigger className="outline-none">
              <Avatar className="h-9 w-9 border border-white/10">
                <AvatarFallback className="bg-gradient-to-br from-violet to-cyan text-xs font-semibold text-background">
                  {initialsFor(user.email ?? "U")}
                </AvatarFallback>
              </Avatar>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel className="flex items-center gap-2">
                <span className="truncate">{user.email}</span>
                <Badge variant="secondary" className="text-[10px]">Signed in</Badge>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/settings">Organization settings</Link>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleSignOut}>Sign out</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <Link href="/login">
            <Button size="sm" variant="outline" title={!configured ? "Connect Supabase to enable sign-in — see the README" : undefined}>
              Sign in
            </Button>
          </Link>
        )}
      </div>
    </header>
  );
}
