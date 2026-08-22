"use client";

import { useActionState, useState } from "react";
import { signIn, signUp, type AuthState } from "@/app/auth/actions";
import { Button } from "@/components/ui/Button";
import { FormRow, Input } from "@/components/ui/Field";
import { cn } from "@/lib/cn";

type Mode = "signin" | "signup";

export function LoginForm({ initialError }: { initialError?: string }) {
  const [mode, setMode] = useState<Mode>("signin");
  const [state, formAction, pending] = useActionState<AuthState, FormData>(
    mode === "signin" ? signIn : signUp,
    initialError ? { error: initialError } : {},
  );

  return (
    <div className="w-full max-w-sm">
      <div
        role="tablist"
        aria-label="Authentication mode"
        className="mb-6 flex rounded-full border border-line bg-surface p-1"
      >
        {(["signin", "signup"] as const).map((value) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={mode === value}
            onClick={() => setMode(value)}
            className={cn(
              "flex-1 rounded-full py-2 text-sm font-medium transition-colors",
              mode === value
                ? "bg-brand text-on-brand"
                : "text-ink-muted hover:text-ink",
            )}
          >
            {value === "signin" ? "Sign in" : "Create account"}
          </button>
        ))}
      </div>

      <form action={formAction} className="space-y-4">
        <FormRow label="Email" htmlFor="email">
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            required
          />
        </FormRow>

        <FormRow
          label="Password"
          htmlFor="password"
          hint={mode === "signup" ? "At least 6 characters." : undefined}
        >
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete={mode === "signin" ? "current-password" : "new-password"}
            placeholder="••••••••"
            required
          />
        </FormRow>

        {state.error && (
          <p
            role="alert"
            className="rounded-lg bg-danger-soft px-3 py-2 text-[13px] text-danger"
          >
            {state.error}
          </p>
        )}

        {state.notice && (
          <p
            role="status"
            className="rounded-lg bg-brand-soft px-3 py-2 text-[13px] text-brand-link"
          >
            {state.notice}
          </p>
        )}

        <Button type="submit" size="lg" loading={pending} className="w-full">
          {mode === "signin" ? "Sign in" : "Create account"}
        </Button>
      </form>
    </div>
  );
}
