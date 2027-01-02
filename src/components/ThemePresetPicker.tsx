"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { saveDemoPreferences } from "@/lib/demo-store";
import type { ThemePreset } from "@/types/database";

const STORAGE_KEY = "money-tracker:theme_preset";
const SYNC_EVENT = "money-tracker:theme-preset-sync";

function isValidPreset(val: string | null): val is ThemePreset {
  return (
    val === "amber" || val === "ocean" || val === "forest" || val === "berry"
  );
}

function subscribeThemePreset(callback: () => void) {
  window.addEventListener(SYNC_EVENT, callback);
  return () => window.removeEventListener(SYNC_EVENT, callback);
}

const PRESETS: {
  id: ThemePreset;
  label: string;
  swatch: string;
  flap: string;
  clasp: string;
  wallet: string;
}[] = [
  {
    id: "amber",
    label: "Amber",
    swatch: "#ea580c",
    flap: "#fdba74",
    clasp: "#c2410c",
    wallet: "#fff7ed",
  },
  {
    id: "ocean",
    label: "Ocean",
    swatch: "#0284c7",
    flap: "#7dd3fc",
    clasp: "#0369a1",
    wallet: "#f0f9ff",
  },
  {
    id: "forest",
    label: "Forest",
    swatch: "#15803d",
    flap: "#86efac",
    clasp: "#166534",
    wallet: "#f0fdf4",
  },
  {
    id: "berry",
    label: "Berry",
    swatch: "#be185d",
    flap: "#f9a8d4",
    clasp: "#9d174d",
    wallet: "#fdf2f8",
  },
];

function applyThemeBranding(presetId: ThemePreset) {
  const preset = PRESETS.find((p) => p.id === presetId) ?? PRESETS[0];

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none"><rect width="64" height="64" rx="16" fill="${preset.swatch}"/><rect x="14" y="20" width="36" height="26" rx="5" fill="${preset.wallet}"/><path d="M14 25C14 22.2386 16.2386 20 19 20H43C44.6569 20 46 21.3431 46 23V25H14Z" fill="${preset.flap}"/><rect x="35" y="29" width="16" height="10" rx="3" fill="${preset.clasp}"/><circle cx="40.5" cy="34" r="2" fill="${preset.wallet}"/></svg>`;
  const iconHref = `data:image/svg+xml,${encodeURIComponent(svg)}`;

  let iconLink = document.querySelector<HTMLLinkElement>(
    'link[rel="icon"][data-dynamic-theme="1"]'
  );
  if (!iconLink) {
    iconLink = document.createElement("link");
    iconLink.rel = "icon";
    iconLink.type = "image/svg+xml";
    iconLink.setAttribute("data-dynamic-theme", "1");
    document.head.appendChild(iconLink);
  }
  iconLink.href = iconHref;

  let themeMeta = document.querySelector<HTMLMetaElement>(
    'meta[name="theme-color"]'
  );
  if (!themeMeta) {
    themeMeta = document.createElement("meta");
    themeMeta.name = "theme-color";
    document.head.appendChild(themeMeta);
  }
  themeMeta.content = preset.swatch;
}

interface ThemePresetPickerProps {
  initialPreset?: ThemePreset;
  isDemo?: boolean;
}

export function ThemePresetPicker({
  initialPreset = "amber",
  isDemo = false,
}: ThemePresetPickerProps) {
  const router = useRouter();
  const getSnapshot = useCallback(() => {
    const stored = sessionStorage.getItem(STORAGE_KEY);
    return isValidPreset(stored) ? stored : initialPreset;
  }, [initialPreset]);
  const getServerSnapshot = useCallback(() => initialPreset, [initialPreset]);
  const active = useSyncExternalStore(
    subscribeThemePreset,
    getSnapshot,
    getServerSnapshot
  );

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", active);
    applyThemeBranding(active);
  }, [active]);

  function selectPreset(id: ThemePreset) {
    sessionStorage.setItem(STORAGE_KEY, id);
    document.documentElement.setAttribute("data-theme", id);
    applyThemeBranding(id);
    window.dispatchEvent(new Event(SYNC_EVENT));

    if (isDemo) {
      saveDemoPreferences({ theme_preset: id });
      return;
    }
    fetch("/api/preferences", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ theme_preset: id }),
    })
      .then((res) => {
        if (res.ok) router.refresh();
      })
      .catch(() => {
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
