"use client";

import { Moon, Sun } from "lucide-react";

import { setAppTheme, useAppTheme } from "@/lib/theme-store";

export function ThemeToggle({ className = "", showLabel = true }: { className?: string; showLabel?: boolean }) {
  const theme = useAppTheme();
  const lightSurface = showLabel || className.includes("text-slate");
  return (
    <div role="group" aria-label="Choose theme" className={`inline-flex items-center gap-2 text-sm font-semibold ${lightSurface ? "text-slate-700" : "text-white"} ${className}`}>
      <button type="button" aria-pressed={theme === "light"} aria-label="Use light theme" onClick={() => setAppTheme("light")} className={`inline-flex min-h-9 items-center gap-2 px-1.5 transition ${theme === "light" ? "font-bold text-[#00D9F5]" : lightSurface ? "text-slate-400 hover:text-[#101C3A]" : "text-white/65 hover:text-white"}`}>
        <Sun className="h-4 w-4" />{showLabel && <span>Light</span>}
      </button>
      <button type="button" aria-pressed={theme === "dark"} aria-label="Use dark theme" onClick={() => setAppTheme("dark")} className={`inline-flex min-h-9 items-center gap-2 px-1.5 transition ${theme === "dark" ? "font-bold text-[#00D9F5]" : lightSurface ? "text-slate-400 hover:text-[#101C3A]" : "text-white/65 hover:text-white"}`}>
        <Moon className="h-4 w-4" />{showLabel && <span>Dark</span>}
      </button>
    </div>
  );
}
