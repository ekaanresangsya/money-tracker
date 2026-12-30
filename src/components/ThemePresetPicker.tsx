"use client";

import { useEffect, useState } from "react";
import { saveDemoPreferences } from "@/lib/demo-store";
import type { ThemePreset } from "@/types/database";

const PRESETS: { id: ThemePreset; label: string; swatch: string }[] = [
  { id: "amber", label: "Amber", swatch: "#ea580c" },
  { id: "ocean", label: "Ocean", swatch: "#0284c7" },
  { id: "forest", label: "Forest", swatch: "#15803d" },
  { id: "berry", label: "Berry", swatch: "#be185d" },
];

interface ThemePresetPickerProps {
  initialPreset?: ThemePreset;
  isDemo?: boolean;
}

export function ThemePresetPicker({
  initialPreset = "amber",
  isDemo = false,
}: ThemePresetPickerProps) {
  const [active, setActive] = useState<ThemePreset>(initialPreset);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", active);
  }, [active]);

  function selectPreset(id: ThemePreset) {
    setActive(id);
    if (isDemo) {
      saveDemoPreferences({ theme_preset: id });
      return;
    }
    fetch("/api/preferences", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ theme_preset: id }),
    }).catch(() => {
      // ignore
    });
  }

  return (
    <div className="flex items-center gap-1.5" title="Tema Warna">
      {PRESETS.map((preset) => (
        <button
          key={preset.id}
          type="button"
          onClick={() => selectPreset(preset.id)}
          aria-label={`Tema ${preset.label}`}
          title={`Tema ${preset.label}`}
          className={`h-4 w-4 rounded-full transition cursor-pointer ${
            active === preset.id
              ? "ring-2 ring-offset-2 ring-[var(--foreground)] scale-110"
              : "opacity-65 hover:opacity-100"
          }`}
          style={{ backgroundColor: preset.swatch }}
        />
      ))}
    </div>
  );
}
