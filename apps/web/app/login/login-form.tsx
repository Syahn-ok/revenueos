"use client";

import { useState } from "react";
import Link from "next/link";
import { Sparkles, AlertCircle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signIn, signUp } from "./actions";

export function LoginForm({
  error,
  message,
  configured,
}: {
  error?: string;
  message?: string;
  configured: boolean;
}) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");

  return (
    <div className="glass-strong w-full max-w-sm rounded-3xl p-8">
      <Link href="/" className="mx-auto flex w-fit items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-md bg-gradient-to-br from-violet to-cyan text-background">
          <Sparkles className="h-4 w-4" strokeWidth={2.5} />
        </span>
        <span className="text-sm font-semibold tracking-tight">RevenueOS</span>
      </Link>

      <h1 className="mt-6 text-xl font-semibold tracking-tight">
        {mode === "signin" ? "Welcome back" : "Create your account"}
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {mode === "signin" ? "Sign in to your workspace" : "Takes about 30 seconds"}
      </p>

      {!configured && (
        <div className="mt-5 flex items-start gap-2 rounded-lg border border-amber/30 bg-amber/10 p-3 text-xs text-amber">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>Sign-in isn&rsquo;t connected yet — add Supabase credentials (see the README) to enable it.</span>
        </div>
      )}
      {error && (
        <div className="mt-5 flex items-start gap-2 rounded-lg border border-rose/30 bg-rose/10 p-3 text-xs text-rose">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {message && (
        <div className="mt-5 flex items-start gap-2 rounded-lg border border-[#66e6a0]/30 bg-[#66e6a0]/10 p-3 text-xs text-[#66e6a0]">
          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      <form action={mode === "signin" ? signIn : signUp} className="mt-6 space-y-4">
        <div>
          <Label className="text-xs text-muted-foreground">Email</Label>
          <Input name="email" type="email" required placeholder="you@company.com" className="mt-1.5" />
        </div>
        <div>
          <Label className="text-xs text-muted-foreground">Password</Label>
          <Input name="password" type="password" required minLength={6} placeholder="••••••••" className="mt-1.5" />
        </div>
        <Button
          type="submit"
          disabled={!configured}
          className="w-full gap-1.5 bg-gradient-to-r from-violet to-cyan text-background hover:opacity-90"
        >
          {mode === "signin" ? "Sign in" : "Create account"}
        </Button>
      </form>

      <p className="mt-5 text-center text-sm text-muted-foreground">
        {mode === "signin" ? "New here?" : "Already have an account?"}{" "}
        <button
          onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          {mode === "signin" ? "Create an account" : "Sign in"}
        </button>
      </p>
    </div>
  );
}
