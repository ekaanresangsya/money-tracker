"use client";

import { useState } from "react";
import { X, Loader2, Trash2 } from "lucide-react";
import {
  createDemoId,
  getDemoBudgets,
  isDemoUser,
  saveDemoBudgets,
  saveDemoPreferences,
} from "@/lib/demo-store";
import type { Category, CategoryBudget } from "@/types/database";

function formatThousand(digits: string): string {
  if (!digits) return "";
  return new Intl.NumberFormat("id-ID").format(Number(digits));
}

interface BudgetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved: () => void;
  onOverallSaved: (limit: number | null) => void;
  categories: Category[];
  budgets: CategoryBudget[];
  overallMonthlyLimit: number | null;
  userId: string;
}

export function BudgetModal({
  isOpen,
  onClose,
  onSaved,
  onOverallSaved,
  categories,
  budgets,
  overallMonthlyLimit,
  userId,
}: BudgetModalProps) {
  const rootExpenseCats = categories.filter(
    (c) => c.type === "expense" && c.parent_id === null
  );

  const [overallDigits, setOverallDigits] = useState<string>(() =>
    overallMonthlyLimit ? String(Math.round(Number(overallMonthlyLimit))) : ""
  );
  const [savingOverall, setSavingOverall] = useState(false);

  const [inputs, setInputs] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    for (const b of budgets) {
      map[b.category_id] = String(Math.round(Number(b.monthly_limit)));
    }
    return map;
  });
  const [savingId, setSavingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  async function handleSaveOverall() {
    setError(null);
    const parsed = Number(overallDigits);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setError("Masukkan nominal batas anggaran bulanan lebih dari 0.");
      return;
    }

    setSavingOverall(true);
    try {
      if (isDemoUser(userId)) {
        saveDemoPreferences({ monthly_budget_limit: parsed });
        onOverallSaved(parsed);
        return;
      }

      const res = await fetch("/api/preferences", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ monthly_budget_limit: parsed }),
      });

      if (!res.ok) {
        const json = await res.json().catch(() => null);
        setError(json?.error ?? "Gagal menyimpan total anggaran bulanan.");
        return;
      }

      onOverallSaved(parsed);
    } catch {
      setError("Gagal menyimpan total anggaran bulanan.");
    } finally {
      setSavingOverall(false);
    }
  }

  async function handleRemoveOverall() {
    setError(null);
    setSavingOverall(true);
    try {
      if (isDemoUser(userId)) {
        saveDemoPreferences({ monthly_budget_limit: null });
        setOverallDigits("");
        onOverallSaved(null);
        return;
      }

      const res = await fetch("/api/preferences", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ monthly_budget_limit: null }),
      });

      if (!res.ok) {
        const json = await res.json().catch(() => null);
        setError(json?.error ?? "Gagal menghapus total anggaran bulanan.");
        return;
      }

      setOverallDigits("");
      onOverallSaved(null);
    } catch {
      setError("Gagal menghapus total anggaran bulanan.");
    } finally {
      setSavingOverall(false);
    }
  }

  async function handleSaveCategory(categoryId: string) {
    setError(null);
    const digits = inputs[categoryId] ?? "";
    const parsed = Number(digits);

    if (!Number.isFinite(parsed) || parsed <= 0) {
      setError("Masukkan nominal batas anggaran lebih dari 0.");
      return;
    }

    setSavingId(categoryId);
    try {
      if (isDemoUser(userId)) {
        const current = getDemoBudgets();
        const exists = current.some((b) => b.category_id === categoryId);
        const nowIso = new Date().toISOString();
        const updated = exists
          ? current.map((b) =>
              b.category_id === categoryId
                ? { ...b, monthly_limit: parsed, updated_at: nowIso }
                : b
            )
          : [
              ...current,
              {
                id: createDemoId("demo-bgt"),
                user_id: userId,
                category_id: categoryId,
                monthly_limit: parsed,
                updated_at: nowIso,
              },
            ];
        saveDemoBudgets(updated);
        onSaved();
        return;
      }

      const res = await fetch("/api/budgets", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category_id: categoryId,
          monthly_limit: parsed,
        }),
      });

      if (!res.ok) {
        const json = await res.json().catch(() => null);
        setError(json?.error ?? "Gagal menyimpan anggaran.");
        return;
      }

      onSaved();
    } catch {
      setError("Gagal menyimpan anggaran.");
    } finally {
      setSavingId(null);
    }
  }

  async function handleRemoveCategory(categoryId: string) {
    setError(null);
    setSavingId(categoryId);
    try {
      if (isDemoUser(userId)) {
        saveDemoBudgets(
          getDemoBudgets().filter((b) => b.category_id !== categoryId)
        );
        setInputs((prev) => ({ ...prev, [categoryId]: "" }));
        onSaved();
        return;
      }

      const res = await fetch(
        `/api/budgets?category_id=${encodeURIComponent(categoryId)}`,
        { method: "DELETE" }
      );
      if (!res.ok) {
        const json = await res.json().catch(() => null);
        setError(json?.error ?? "Gagal menghapus anggaran.");
        return;
      }

      setInputs((prev) => ({ ...prev, [categoryId]: "" }));
      onSaved();
    } catch {
      setError("Gagal menghapus anggaran.");
    } finally {
      setSavingId(null);
    }
  }

  const activeBudgetSet = new Set(budgets.map((b) => b.category_id));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
      <div className="w-full max-w-lg max-h-[85vh] flex flex-col rounded-xl bg-[var(--card)] border border-[var(--border)] shadow-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-semibold">Atur Anggaran Bulanan</h2>
            <p className="text-xs text-[var(--muted-foreground)]">
              Tetapkan batas total bulanan dan batas per kategori utama
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--muted)] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mb-3 rounded-lg bg-[var(--primary)]/10 border border-[var(--primary)]/30 p-3 text-xs text-[var(--primary)]">
            {error}
          </div>
        )}

        {/* Total Anggaran Bulanan (Semua Kategori) */}
        <div className="mb-4 rounded-xl bg-[var(--muted)]/55 border border-[var(--border)] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div>
            <p className="text-xs font-semibold">Total Anggaran Bulanan</p>
            <p className="text-[11px] text-[var(--muted-foreground)]">
              Batas keseluruhan tanpa peduli kategori
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <div className="relative">
              <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[11px] font-medium text-[var(--muted-foreground)]">
                Rp
              </span>
              <input
                type="text"
                inputMode="numeric"
                value={formatThousand(overallDigits)}
                onChange={(e) =>
                  setOverallDigits(e.target.value.replace(/\D/g, ""))
                }
                placeholder="0"
                className="w-36 pl-8 pr-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] text-xs font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
              />
            </div>

            <button
              type="button"
              disabled={savingOverall || !overallDigits}
              onClick={handleSaveOverall}
              className="px-3 py-1.5 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] hover:opacity-90 disabled:opacity-40 text-xs font-semibold flex items-center gap-1 cursor-pointer"
            >
              {savingOverall && <Loader2 className="h-3 w-3 animate-spin" />}
              Simpan
            </button>

            {overallMonthlyLimit !== null && overallMonthlyLimit > 0 && (
              <button
                type="button"
                disabled={savingOverall}
                onClick={handleRemoveOverall}
                className="p-1.5 rounded-lg text-[var(--muted-foreground)] hover:text-[var(--primary)] hover:bg-[var(--primary)]/10 cursor-pointer"
                title="Hapus total anggaran bulanan"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Per Kategori */}
        <div className="overflow-y-auto divide-y divide-[var(--border)] border border-[var(--border)] rounded-xl">
          {rootExpenseCats.length === 0 ? (
            <p className="p-4 text-xs text-center text-[var(--muted-foreground)]">
              Belum ada kategori pengeluaran.
            </p>
          ) : (
            rootExpenseCats.map((cat) => {
              const hasBudget = activeBudgetSet.has(cat.id);
              const digits = inputs[cat.id] ?? "";
              const isSaving = savingId === cat.id;

              return (
                <div
                  key={cat.id}
                  className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="h-3 w-3 rounded-full shrink-0"
                      style={{ backgroundColor: cat.color }}
                    />
                    <span className="text-xs font-semibold truncate">
                      {cat.name}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <div className="relative">
                      <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[11px] font-medium text-[var(--muted-foreground)]">
                        Rp
                      </span>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={formatThousand(digits)}
                        onChange={(e) =>
                          setInputs((prev) => ({
                            ...prev,
                            [cat.id]: e.target.value.replace(/\D/g, ""),
                          }))
                        }
                        placeholder="0"
                        className="w-36 pl-8 pr-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] text-xs font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
                      />
                    </div>

                    <button
                      type="button"
                      disabled={isSaving || !digits}
                      onClick={() => handleSaveCategory(cat.id)}
                      className="px-3 py-1.5 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] hover:opacity-90 disabled:opacity-40 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      {isSaving && <Loader2 className="h-3 w-3 animate-spin" />}
                      Simpan
                    </button>

                    {hasBudget && (
                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={() => handleRemoveCategory(cat.id)}
                        className="p-1.5 rounded-lg text-[var(--muted-foreground)] hover:text-[var(--primary)] hover:bg-[var(--primary)]/10 cursor-pointer"
                        title="Hapus batas anggaran"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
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
