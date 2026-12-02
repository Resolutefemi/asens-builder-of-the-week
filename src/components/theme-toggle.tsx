"use client";

import { Moon, Sun } from "@phosphor-icons/react/ssr";
import { cn } from "@/lib/utils";

/**
 * Theme toggle. The icon pair is switched purely with CSS (`hidden dark:block`),
 * so there is no mounted-state dance and no hydration mismatch. The click
 * handler reads the live DOM class and persists the choice.
 */
export function ThemeToggle({ className }: { className?: string }) {
  function toggle() {
    const root = document.documentElement;
    const next = !root.classList.contains("dark");
    root.classList.toggle("dark", next);
    root.classList.toggle("light", !next);
    root.style.colorScheme = next ? "dark" : "light";
    try {
      localStorage.setItem("asens-theme", next ? "dark" : "light");
    } catch {
      /* ignore */
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle color theme"
      title="Toggle theme"
      className={cn("icon-pill", className)}
    >
      <Sun className="hidden h-[17px] w-[17px] dark:block" />
      <Moon className="block h-[17px] w-[17px] dark:hidden" />
    </button>
  );
}
