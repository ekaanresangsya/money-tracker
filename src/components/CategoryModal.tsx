"use client";

import { useState } from "react";
import { X, Trash2, Plus, Loader2 } from "lucide-react";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import {
  createDemoId,
  getDemoCategories,
  getDemoTransactions,
  isDemoUser,
  saveDemoCategories,
  saveDemoTransactions,
} from "@/lib/demo-store";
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

interface PendingDeleteTarget {
  id: string;
  name: string;
  transactionCount: number;
  subcategoryCount: number;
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
  const [pendingDelete, setPendingDelete] =
    useState<PendingDeleteTarget | null>(null);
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
      if (isDemoUser(userId)) {
        const current = getDemoCategories();
        const newCat: Category = {
          id: createDemoId("demo-cat"),
          user_id: userId,
          parent_id: null,
          name: trimmed,
          type,
          color,
          icon: "tag",
          created_at: new Date().toISOString(),
        };
        saveDemoCategories([...current, newCat]);
        setName("");
        onUpdated();
        return;
      }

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

  async function executeDelete(id: string) {
    setError(null);
    setDeletingId(id);
    try {
      if (isDemoUser(userId)) {
        const allCats = getDemoCategories();
        const removedIds = new Set(
          allCats.filter((c) => c.id === id || c.parent_id === id).map((c) => c.id)
        );
        saveDemoCategories(allCats.filter((c) => !removedIds.has(c.id)));
        saveDemoTransactions(
          getDemoTransactions().map((tx) =>
            tx.category_id && removedIds.has(tx.category_id)
              ? { ...tx, category_id: null, category: null }
              : tx
          )
        );
        setPendingDelete(null);
        onUpdated();
        return;
      }

      const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const json = await res.json().catch(() => null);
        setError(json?.error ?? "Gagal menghapus kategori.");
        return;
      }
      setPendingDelete(null);
      onUpdated();
    } catch {
      setError("Gagal menghapus kategori.");
    } finally {
      setDeletingId(null);
    }
  }

  async function handleRequestDelete(cat: Category) {
    setError(null);
    setDeletingId(cat.id);
    try {
      let transactionCount = 0;
      let subcategoryCount = 0;

      if (isDemoUser(userId)) {
        const childIds = getDemoCategories()
          .filter((c) => c.parent_id === cat.id)
          .map((c) => c.id);
        subcategoryCount = childIds.length;
        const allIds = new Set([cat.id, ...childIds]);
        transactionCount = getDemoTransactions().filter(
          (tx) => tx.category_id && allIds.has(tx.category_id)
        ).length;
      } else {
        const res = await fetch(`/api/categories/${cat.id}`, {
          cache: "no-store",
        });
        if (res.ok) {
          const json = await res.json();
          transactionCount = Number(json.transactionCount ?? 0);
          subcategoryCount = Number(json.subcategoryCount ?? 0);
        }
      }

      setPendingDelete({
        id: cat.id,
        name: cat.name,
        transactionCount,
        subcategoryCount,
      });
      setDeletingId(null);
    } catch {
      setError("Gagal memeriksa penggunaan kategori.");
      setDeletingId(null);
    }
  }

  async function handleAddSubcategory(parentCategory: Category) {
    setError(null);
    const trimmed = (subInputs[parentCategory.id] ?? "").trim();
    if (!trimmed) return;

    setAddingSubFor(parentCategory.id);
    try {
      if (isDemoUser(userId)) {
        const current = getDemoCategories();
        const newSub: Category = {
          id: createDemoId("demo-sub"),
          user_id: userId,
          parent_id: parentCategory.id,
          name: trimmed,
          type: parentCategory.type,
          color: parentCategory.color,
          icon: parentCategory.icon,
          created_at: new Date().toISOString(),
        };
        saveDemoCategories([...current, newSub]);
        setSubInputs((prev) => ({ ...prev, [parentCategory.id]: "" }));
        onUpdated();
        return;
      }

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
      <div className="w-full max-w-lg rounded-xl bg-[var(--card)] border border-[var(--border)] shadow-xl p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-semibold">
            Kelola Kategori &amp; Sub-Kategori
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--muted)] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-[var(--muted)] mb-4">
          <button
            type="button"
            onClick={() => setType("expense")}
            className={`py-2 rounded-md text-xs font-semibold transition cursor-pointer ${
              type === "expense"
                ? "bg-[var(--card)] text-[var(--primary)] shadow-xs"
                : "text-[var(--muted-foreground)]"
            }`}
          >
            Pengeluaran
          </button>
          <button
            type="button"
            onClick={() => setType("income")}
            className={`py-2 rounded-md text-xs font-semibold transition cursor-pointer ${
              type === "income"
                ? "bg-[var(--card)] text-teal-600 dark:text-teal-400 shadow-xs"
                : "text-[var(--muted-foreground)]"
            }`}
          >
            Pemasukan
          </button>
        </div>

        {error && (
          <div className="mb-3 rounded-lg bg-[var(--primary)]/10 border border-[var(--primary)]/30 p-3 text-xs text-[var(--primary)]">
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
              className="flex-1 px-3.5 py-2 rounded-lg border border-[var(--border)] bg-[var(--background)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
            />
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] hover:opacity-90 disabled:opacity-60 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              {saving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Plus className="h-3.5 w-3.5" />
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
                    ? "border-zinc-900 dark:border-white scale-110"
                    : "border-transparent"
                }`}
                style={{ backgroundColor: preset }}
                aria-label={`Pilih warna ${preset}`}
              />
            ))}
          </div>
        </form>

        <div className="max-h-72 overflow-y-auto divide-y divide-[#eeeae0] dark:divide-zinc-800 border border-[#e6e2d8] dark:border-zinc-800 rounded-xl">
          {rootCategories.length === 0 ? (
            <p className="p-4 text-sm text-center text-zinc-500">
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
                      <span className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
                        {cat.name}
                      </span>
                    </div>
                    <button
                      type="button"
                      disabled={deletingId === cat.id}
                      onClick={() => handleRequestDelete(cat)}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-orange-700 hover:bg-orange-50 dark:hover:bg-orange-950/40 cursor-pointer"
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
                          className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-md bg-[#f2efe8] dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300"
                        >
                          {sub.name}
                          <button
                            type="button"
                            disabled={deletingId === sub.id}
                            onClick={() => handleRequestDelete(sub)}
                            className="text-zinc-400 hover:text-orange-700 cursor-pointer"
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
                      className="flex-1 px-2.5 py-1 rounded-lg border border-[#e6e2d8] dark:border-zinc-700 bg-[#faf9f6] dark:bg-zinc-900 text-xs text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-1 focus:ring-zinc-900 dark:focus:ring-zinc-400"
                    />
                    <button
                      type="button"
                      disabled={addingSubFor === cat.id}
                      onClick={() => handleAddSubcategory(cat)}
                      className="px-2.5 py-1 rounded-lg bg-[#f2efe8] dark:bg-zinc-800 hover:bg-zinc-900 hover:text-white dark:hover:bg-zinc-100 dark:hover:text-zinc-900 text-xs font-medium text-zinc-700 dark:text-zinc-200 transition cursor-pointer"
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

      <ConfirmDialog
        isOpen={Boolean(pendingDelete)}
        title={pendingDelete ? `Hapus "${pendingDelete.name}"?` : ""}
        loading={
          Boolean(pendingDelete) && deletingId === pendingDelete?.id
        }
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) executeDelete(pendingDelete.id);
        }}
        description={
          pendingDelete ? (
            <>
              {pendingDelete.transactionCount > 0 && (
                <>
                  Kategori ini sudah digunakan pada{" "}
                  <strong className="text-[var(--foreground)]">
                    {pendingDelete.transactionCount} transaksi
                  </strong>
                  .{" "}
                </>
              )}
              {pendingDelete.subcategoryCount > 0 && (
                <>
                  Kategori ini juga memiliki{" "}
                  <strong className="text-[var(--foreground)]">
                    {pendingDelete.subcategoryCount} sub-kategori
                  </strong>{" "}
                  yang akan ikut terhapus.{" "}
                </>
              )}
              {pendingDelete.transactionCount > 0 ? (
                <>
                  Transaksi yang terdampak tidak akan terhapus dan akan berubah
                  menjadi{" "}
                  <strong className="text-[var(--foreground)]">
                    Tanpa Kategori
                  </strong>
                  .
                </>
              ) : (
                "Kategori yang dihapus tidak dapat dikembalikan."
              )}
            </>
          ) : null
        }
      />
    </div>
  );
}
