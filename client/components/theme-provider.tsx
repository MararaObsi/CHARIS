"use client";

import { ReactNode } from "react";

import { useAppTheme } from "@/lib/theme-store";

export function ThemeProvider({ children }: { children: ReactNode }) {
  const theme = useAppTheme();
  return <div id="charis-app" data-theme={theme} className="flex min-h-screen flex-col">{children}</div>;
}
