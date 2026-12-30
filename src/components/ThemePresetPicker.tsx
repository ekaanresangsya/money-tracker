"use client";

import { useEffect, useSyncExternalStore } from "react";

const THEME_KEY = "money-tracker:theme-preset";
const THEME_EVENT = "money-tracker:theme-change";

const PRESETS = [
  { id: "amber", label: "Amber", swatch: "#ea580c" },
  { id: "ocean", label: "Ocean", swatch: "#0284c7" },
  { id: "forest", label: "Forest", swatch: "#15803d" },
  { id: "berry", label: "Berry", swatch: "#be185d" },
] as const;

type PresetId = (typeof PRESETS)[number]["id"];

function subscribeTheme(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(THEME_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(THEME_EVENT, cb);
  };
}

function getThemeSnapshot(): PresetId {
  try {
    const val = window.localStorage.getItem(THEME_KEY);
    if (PRESETS.some((p) => p.id === val)) return val as PresetId;
  } catch {
    // ignore
  }
  return "amber";
}

function getServerThemeSnapshot(): PresetId {
  return "amber";
}

export function ThemePresetPicker() {
  const active = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getServerThemeSnapshot
  );

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", active);
  }, [active]);

  function selectPreset(id: PresetId) {
    try {
      window.localStorage.setItem(THEME_KEY, id);
      window.dispatchEvent(new Event(THEME_EVENT));
    } catch {
      // ignore
    }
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
