"use client";

import { IconButton } from "@/components/ui/Button";
import { MoonIcon, SunIcon } from "@/components/ui/icons";
import { useTheme } from "@/lib/hooks/useTheme";

/**
 * Which glyph shows is decided by CSS from `[data-theme]`, not by React state,
 * so the button is correct in the very first paint and cannot cause a
 * hydration mismatch.
 */
export function ThemeToggle({ size = "md" }: { size?: "sm" | "md" }) {
  const { toggle } = useTheme();

  return (
    <IconButton label="Toggle light or dark theme" size={size} onClick={toggle}>
      <MoonIcon size={18} className="block dark:hidden" />
      <SunIcon size={18} className="hidden dark:block" />
    </IconButton>
  );
}
