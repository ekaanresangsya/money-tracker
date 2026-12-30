"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Sun, Moon, Monitor } from "lucide-react";

const MODE_KEY = "money-tracker:color-mode";
const MODE_EVENT = "money-tracker:color-mode-change";

type ColorMode = "light" | "dark" | "system";

const OPTIONS: { id: ColorMode; label: string; icon: typeof Sun }[] = [
  { id: "light", label: "Mode Terang", icon: Sun },
  { id: "dark", label: "Mode Gelap", icon: Moon },
  { id: "system", label: "Ikuti Sistem", icon: Monitor },
];

function subscribeMode(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(MODE_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(MODE_EVENT, cb);
  };
}

function getModeSnapshot(): ColorMode {
  try {
    const val = window.localStorage.getItem(MODE_KEY);
    if (val === "light" || val === "dark" || val === "system") return val;
  } catch {
    // ignore
  }
  return "system";
}

function getServerModeSnapshot(): ColorMode {
  return "system";
}

function applyColorMode(mode: ColorMode) {
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const isDark = mode === "dark" || (mode === "system" && prefersDark);
  document.documentElement.classList.toggle("dark", isDark);
}

export function ColorModeToggle() {
  const mode = useSyncExternalStore(
    subscribeMode,
    getModeSnapshot,
    getServerModeSnapshot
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
    try {
      window.localStorage.setItem(MODE_KEY, next);
      window.dispatchEvent(new Event(MODE_EVENT));
    } catch {
      // ignore
    }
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
