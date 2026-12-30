"use client";

import { useEffect, useState } from "react";
import { Sun, Moon, Monitor } from "lucide-react";
import { saveDemoPreferences } from "@/lib/demo-store";
import type { ColorMode } from "@/types/database";

const OPTIONS: { id: ColorMode; label: string; icon: typeof Sun }[] = [
  { id: "light", label: "Mode Terang", icon: Sun },
  { id: "dark", label: "Mode Gelap", icon: Moon },
  { id: "system", label: "Ikuti Sistem", icon: Monitor },
];

function applyColorMode(mode: ColorMode) {
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const isDark = mode === "dark" || (mode === "system" && prefersDark);
  document.documentElement.classList.toggle("dark", isDark);
}

interface ColorModeToggleProps {
  initialMode?: ColorMode;
  isDemo?: boolean;
}

export function ColorModeToggle({
  initialMode = "system",
  isDemo = false,
}: ColorModeToggleProps) {
  const [mode, setMode] = useState<ColorMode>(initialMode);

  useEffect(() => {
    applyColorMode(mode);

    if (mode !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => applyColorMode("system");
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [mode]);

  function selectMode(next: ColorMode) {
    setMode(next);
    if (isDemo) {
      saveDemoPreferences({ color_mode: next });
      return;
    }
    fetch("/api/preferences", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ color_mode: next }),
    }).catch(() => {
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
