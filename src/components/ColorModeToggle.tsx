"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { Sun, Moon, Monitor } from "lucide-react";
import { saveDemoPreferences } from "@/lib/demo-store";
import type { ColorMode } from "@/types/database";

const STORAGE_KEY = "money-tracker:color_mode";
const SYNC_EVENT = "money-tracker:color-mode-sync";

const OPTIONS: { id: ColorMode; label: string; icon: typeof Sun }[] = [
  { id: "light", label: "Mode Terang", icon: Sun },
  { id: "dark", label: "Mode Gelap", icon: Moon },
  { id: "system", label: "Ikuti Sistem", icon: Monitor },
];

function isValidMode(val: string | null): val is ColorMode {
  return val === "light" || val === "dark" || val === "system";
}

function applyColorMode(mode: ColorMode) {
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const isDark = mode === "dark" || (mode === "system" && prefersDark);
  document.documentElement.classList.toggle("dark", isDark);
}

function subscribeColorMode(callback: () => void) {
  window.addEventListener(SYNC_EVENT, callback);
  return () => window.removeEventListener(SYNC_EVENT, callback);
}

interface ColorModeToggleProps {
  initialMode?: ColorMode;
  isDemo?: boolean;
}

export function ColorModeToggle({
  initialMode = "system",
  isDemo = false,
}: ColorModeToggleProps) {
  const router = useRouter();
  const getSnapshot = useCallback(() => {
    const stored = sessionStorage.getItem(STORAGE_KEY);
    return isValidMode(stored) ? stored : initialMode;
  }, [initialMode]);
  const getServerSnapshot = useCallback(() => initialMode, [initialMode]);
  const mode = useSyncExternalStore(
    subscribeColorMode,
    getSnapshot,
    getServerSnapshot
  );

  useEffect(() => {
    applyColorMode(mode);

    if (mode !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => applyColorMode("system");
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [mode]);

  function selectMode(next: ColorMode) {
    sessionStorage.setItem(STORAGE_KEY, next);
    applyColorMode(next);
    window.dispatchEvent(new Event(SYNC_EVENT));

    if (isDemo) {
      saveDemoPreferences({ color_mode: next });
      return;
    }
    fetch("/api/preferences", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ color_mode: next }),
    })
      .then((res) => {
        if (res.ok) router.refresh();
      })
      .catch(() => {
        // ignore
      });
  }

  return (
    <div
      className="inline-flex items-center rounded-lg bg-[var(--muted)] p-0.5 border border-[var(--border)]"
      role="group"
      aria-label="Mode tampilan"
    >
      {OPTIONS.map((opt) => {
        const Icon = opt.icon;
        const active = mode === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => selectMode(opt.id)}
            title={opt.label}
            aria-label={opt.label}
            aria-pressed={active}
            className={`p-1.5 rounded-md transition cursor-pointer ${
              active
                ? "bg-[var(--card)] text-[var(--primary)] shadow-xs"
                : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
          </button>
        );
      })}
    </div>
  );
}
