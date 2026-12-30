"use client";

import { useState } from "react";
import { X, Trash2, Plus, Loader2 } from "lucide-react";
import type { Category, TransactionType } from "@/types/database";

const PRESET_COLORS = [
  "#f97316",
  "#3b82f6",
  "#ec4899",
  "#eab308",
  "#8b5cf6",
  "#ef4444",
  "#10b981",
  "#14b8a6",
  "#06b6d4",
  "#64748b",
];

interface CategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpdated: () => void;
  categories: Category[];
  userId: string;
}

export function CategoryModal({
  isOpen,
  onClose,
  onUpdated,
  categories,
  userId,
}: CategoryModalProps) {
  const [name, setName] = useState("");
  const [type, setType] = useState<TransactionType>("expense");
  const [color, setColor] = useState(PRESET_COLORS[0]);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [subInputs, setSubInputs] = useState<Record<string, string>>({});
  const [addingSubFor, setAddingSubFor] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const trimmed = name.trim();
    if (!trimmed) return;

    setSaving(true);
    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          parent_id: null,
          name: trimmed,
          type,
          color,
          icon: "tag",
        }),
      });

      if (!res.ok) {
        const json = await res.json().catch(() => null);
        setError(json?.error ?? "Gagal menambahkan kategori.");
        return;
      }

      setName("");
      onUpdated();
    } catch {
      setError("Gagal menambahkan kategori.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    setError(null);
    setDeletingId(id);
    try {
      const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const json = await res.json().catch(() => null);
        setError(json?.error ?? "Gagal menghapus kategori.");
        return;
      }
      onUpdated();
    } catch {
      setError("Gagal menghapus kategori.");
    } finally {
      setDeletingId(null);
    }
  }

  async function handleAddSubcategory(parentCategory: Category) {
    setError(null);
    const trimmed = (subInputs[parentCategory.id] ?? "").trim();
    if (!trimmed) return;

    setAddingSubFor(parentCategory.id);
    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          parent_id: parentCategory.id,
          name: trimmed,
          type: parentCategory.type,
          color: parentCategory.color,
          icon: parentCategory.icon,
        }),
      });

      if (!res.ok) {
        const json = await res.json().catch(() => null);
        setError(json?.error ?? "Gagal menambahkan sub-kategori.");
        return;
      }

      setSubInputs((prev) => ({ ...prev, [parentCategory.id]: "" }));
      onUpdated();
    } catch {
      setError("Gagal menambahkan sub-kategori.");
    } finally {
      setAddingSubFor(null);
    }
  }

  const rootCategories = categories.filter(
    (c) => c.type === type && c.parent_id === null
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            Kelola Kategori &amp; Sub-Kategori
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 mb-4">
          <button
            type="button"
            onClick={() => setType("expense")}
            className={`py-2 rounded-lg text-sm font-medium transition cursor-pointer ${
              type === "expense"
                ? "bg-white dark:bg-slate-900 text-rose-600 shadow-xs"
                : "text-slate-600 dark:text-slate-400"
            }`}
          >
            Pengeluaran
          </button>
          <button
            type="button"
            onClick={() => setType("income")}
            className={`py-2 rounded-lg text-sm font-medium transition cursor-pointer ${
              type === "income"
                ? "bg-white dark:bg-slate-900 text-emerald-600 shadow-xs"
                : "text-slate-600 dark:text-slate-400"
            }`}
          >
            Pemasukan
          </button>
        </div>

        {error && (
          <div className="mb-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 p-3 text-sm text-rose-700 dark:text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={handleAdd} className="space-y-3 mb-5">
          <div className="flex gap-2">
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nama kategori baru..."
              className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-sm font-medium flex items-center gap-1.5 cursor-pointer"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
              Tambah
            </button>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {PRESET_COLORS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setColor(preset)}
                className={`h-6 w-6 rounded-full border-2 transition cursor-pointer ${
                  color === preset
                    ? "border-slate-900 dark:border-white scale-110"
                    : "border-transparent"
                }`}
                style={{ backgroundColor: preset }}
                aria-label={`Pilih warna ${preset}`}
              />
            ))}
          </div>
        </form>

        <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl">
          {rootCategories.length === 0 ? (
            <p className="p-4 text-sm text-center text-slate-500">
              Belum ada kategori.
            </p>
          ) : (
            rootCategories.map((cat) => {
              const children = categories.filter((c) => c.parent_id === cat.id);

              return (
                <div key={cat.id} className="px-3.5 py-3 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="h-3 w-3 rounded-full shrink-0"
                        style={{ backgroundColor: cat.color }}
                      />
                      <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                        {cat.name}
                      </span>
                    </div>
                    <button
                      type="button"
                      disabled={deletingId === cat.id}
                      onClick={() => handleDelete(cat.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                      title="Hapus kategori"
                    >
                      {deletingId === cat.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </button>
                  </div>

                  {children.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pl-5">
                      {children.map((sub) => (
                        <span
                          key={sub.id}
                          className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                        >
                          {sub.name}
                          <button
                            type="button"
                            disabled={deletingId === sub.id}
                            onClick={() => handleDelete(sub.id)}
                            className="text-slate-400 hover:text-rose-600 cursor-pointer"
                            title="Hapus sub-kategori"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex gap-1.5 pl-5">
                    <input
                      type="text"
                      value={subInputs[cat.id] ?? ""}
                      onChange={(e) =>
                        setSubInputs((prev) => ({
                          ...prev,
                          [cat.id]: e.target.value,
                        }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddSubcategory(cat);
                        }
                      }}
                      placeholder="Tambah sub-kategori..."
                      className="flex-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                    <button
                      type="button"
                      disabled={addingSubFor === cat.id}
                      onClick={() => handleAddSubcategory(cat)}
                      className="px-2.5 py-1 rounded-lg bg-slate-200 dark:bg-slate-700 hover:bg-emerald-600 hover:text-white text-xs font-medium text-slate-700 dark:text-slate-200 transition cursor-pointer"
                    >
                      {addingSubFor === cat.id ? "..." : "+ Sub"}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
