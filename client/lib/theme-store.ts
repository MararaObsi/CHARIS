"use client";

import { useSyncExternalStore } from "react";

export type AppTheme = "light" | "dark";

const storageKey = "charis-dashboard-theme";
const listeners = new Set<() => void>();

function getSnapshot(): AppTheme {
  return window.localStorage.getItem(storageKey) === "dark" ? "dark" : "light";
}

function getServerSnapshot(): AppTheme {
  return "light";
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const handleStorage = (event: StorageEvent) => {
    if (event.key === storageKey) listener();
  };
  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

export function useAppTheme() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function setAppTheme(theme: AppTheme) {
  window.localStorage.setItem(storageKey, theme);
  listeners.forEach((listener) => listener());
}
