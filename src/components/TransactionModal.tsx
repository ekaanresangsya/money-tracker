"use client";

import { useState } from "react";
import {
  X,
  Loader2,
  ChevronDown,
  ChevronRight,
  Check,
  Search,
} from "lucide-react";
import { DateTimePicker } from "@/components/DateTimePicker";
import {
  createDemoId,
  getDemoTransactions,
  isDemoUser,
  saveDemoTransactions,
} from "@/lib/demo-store";
import type {
  Category,
  TransactionType,
  TransactionWithCategory,
} from "@/types/database";

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved: () => void;
  categories: Category[];
  userId: string;
  editingTransaction?: TransactionWithCategory | null;
}

function formatThousand(digits: string): string {
  if (!digits) return "";
  return new Intl.NumberFormat("id-ID").format(Number(digits));
}

export function TransactionModal({
  isOpen,
  onClose,
  onSaved,
  categories,
  userId,
  editingTransaction,
}: TransactionModalProps) {
  const initialDigits = editingTransaction
    ? String(Math.round(Number(editingTransaction.amount)))
    : "";

  const initialCategory = editingTransaction?.category_id
    ? categories.find((c) => c.id === editingTransaction.category_id)
    : undefined;

  const [type, setType] = useState<TransactionType>(
    editingTransaction?.type ?? "expense"
  );
  const [amountDigits, setAmountDigits] = useState<string>(initialDigits);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(
    editingTransaction?.category_id ?? ""
  );
  const [pickerOpen, setPickerOpen] = useState(false);
  const [categorySearch, setCategorySearch] = useState("");
  const [expandedParents, setExpandedParents] = useState<
    Record<string, boolean>
  >(() =>
    initialCategory?.parent_id ? { [initialCategory.parent_id]: true } : {}
  );
  const [occurredAtDate, setOccurredAtDate] = useState<Date>(() =>
    editingTransaction ? new Date(editingTransaction.occurred_at) : new Date()
  );
  const [note, setNote] = useState<string>(editingTransaction?.note ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const rootCategories = categories.filter(
    (c) => c.type === type && c.parent_id === null
  );

  const validSelectedCategory = categories.find(
    (c) => c.id === selectedCategoryId && c.type === type
  );
  const resolvedCategoryId =
    validSelectedCategory?.id ?? rootCategories[0]?.id ?? "";

  const resolvedCategory = categories.find((c) => c.id === resolvedCategoryId);
  const resolvedParent = resolvedCategory?.parent_id
    ? categories.find((c) => c.id === resolvedCategory.parent_id)
    : undefined;

  const selectedLabel = resolvedCategory
    ? resolvedParent
      ? `${resolvedParent.name} • ${resolvedCategory.name}`
      : resolvedCategory.name
    : "Tanpa Kategori";
  const selectedColor =
    resolvedParent?.color ?? resolvedCategory?.color ?? "#64748b";

  function handleAmountChange(raw: string) {
    const digitsOnly = raw.replace(/\D/g, "");
    setAmountDigits(digitsOnly);
  }

  function toggleExpand(parentId: string) {
    setExpandedParents((prev) => ({ ...prev, [parentId]: !prev[parentId] }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const parsedAmount = Number(amountDigits);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError("Nominal harus lebih dari 0.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        type,
        amount: parsedAmount,
        category_id: resolvedCategoryId || null,
        occurred_at: occurredAtDate.toISOString(),
        note: note.trim() || null,
      };

      if (isDemoUser(userId)) {
        const all = getDemoTransactions();
        const cat = categories.find((c) => c.id === payload.category_id) ?? null;
        const nowIso = new Date().toISOString();
        const catSnapshot = cat
          ? {
              id: cat.id,
              parent_id: cat.parent_id,
              name: cat.name,
              color: cat.color,
              icon: cat.icon,
              type: cat.type,
            }
          : null;

        if (editingTransaction) {
          const updated = all.map((tx) =>
            tx.id === editingTransaction.id
              ? {
                  ...tx,
                  ...payload,
                  updated_at: nowIso,
                  category: catSnapshot,
                }
              : tx
          );
          saveDemoTransactions(updated);
        } else {
          const newTx: TransactionWithCategory = {
            id: createDemoId("demo-tx"),
            user_id: userId,
            ...payload,
            created_at: nowIso,
            updated_at: nowIso,
            category: catSnapshot,
          };
          saveDemoTransactions([newTx, ...all]);
        }

        onSaved();
        onClose();
        return;
      }

      const res = editingTransaction
        ? await fetch(`/api/transactions/${editingTransaction.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          })
        : await fetch("/api/transactions", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });

      if (!res.ok) {
        const json = await res.json().catch(() => null);
        setError(json?.error ?? "Gagal menyimpan transaksi.");
        return;
      }

      onSaved();
      onClose();
    } catch {
      setError("Gagal menyimpan transaksi.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
      <div className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-xl bg-[var(--card)] border border-[var(--border)] shadow-xl p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-semibold">
            {editingTransaction ? "Edit Transaksi" : "Catat Transaksi"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--muted)] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-lg bg-[var(--primary)]/10 border border-[var(--primary)]/30 p-3 text-xs text-[var(--primary)]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-[var(--muted)]">
            <button
              type="button"
              onClick={() => {
                setType("expense");
                setSelectedCategoryId("");
                setCategorySearch("");
                setPickerOpen(false);
              }}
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
              onClick={() => {
                setType("income");
                setSelectedCategoryId("");
                setCategorySearch("");
                setPickerOpen(false);
              }}
              className={`py-2 rounded-md text-xs font-semibold transition cursor-pointer ${
                type === "income"
                  ? "bg-[var(--card)] text-teal-600 dark:text-teal-400 shadow-xs"
                  : "text-[var(--muted-foreground)]"
              }`}
            >
              Pemasukan
            </button>
          </div>

          {/* Nominal dengan pemisah ribuan otomatis */}
          <div>
            <label className="block text-xs font-medium text-[var(--muted-foreground)] mb-1.5">
              Nominal (Rp)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-[var(--muted-foreground)]">
                Rp
              </span>
              <input
                type="text"
                inputMode="numeric"
                required
                value={formatThousand(amountDigits)}
                onChange={(e) => handleAmountChange(e.target.value)}
                placeholder="25.000"
                className="w-full pl-9 pr-3.5 py-2.5 rounded-lg border border-[var(--border)] bg-[var(--background)] text-sm font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
              />
            </div>
          </div>

          {/* Kategori & Sub-Kategori terpadu (Expand / Collapse) */}
          <div>
            <label className="block text-xs font-medium text-[var(--muted-foreground)] mb-1.5">
              Kategori
            </label>
            <button
              type="button"
              onClick={() => setPickerOpen((prev) => !prev)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--border)] bg-[var(--background)] text-sm flex items-center justify-between gap-2 hover:bg-[var(--muted)]/50 transition cursor-pointer"
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <span
                  className="h-3 w-3 rounded-full shrink-0"
                  style={{ backgroundColor: selectedColor }}
                />
                <span className="truncate font-medium">{selectedLabel}</span>
              </span>
              <ChevronDown
                className={`h-4 w-4 text-[var(--muted-foreground)] transition-transform shrink-0 ${
                  pickerOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {pickerOpen && (
              <div className="mt-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] overflow-hidden">
                <div className="p-2 border-b border-[var(--border)] bg-[var(--card)]">
                  <div className="relative">
                    <Search className="h-3.5 w-3.5 text-[var(--muted-foreground)] absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={categorySearch}
                      onChange={(e) => setCategorySearch(e.target.value)}
                      placeholder="Cari kategori atau sub-kategori..."
                      className="w-full pl-8 pr-3 py-1.5 rounded-md border border-[var(--border)] bg-[var(--background)] text-xs focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
                    />
                  </div>
                </div>

                <div className="max-h-52 overflow-y-auto divide-y divide-[var(--border)]">
                  {(() => {
                    const q = categorySearch.trim().toLowerCase();
                    const visibleRoots = rootCategories.filter((cat) => {
                      if (!q) return true;
                      if (cat.name.toLowerCase().includes(q)) return true;
                      return categories.some(
                        (c) =>
                          c.parent_id === cat.id &&
                          c.name.toLowerCase().includes(q)
                      );
                    });

                    if (visibleRoots.length === 0) {
                      return (
                        <p className="p-3 text-xs text-center text-[var(--muted-foreground)]">
                          {q
                            ? "Kategori tidak ditemukan."
                            : "Belum ada kategori."}
                        </p>
                      );
                    }

                    return visibleRoots.map((cat) => {
                      const allChildren = categories.filter(
                        (c) => c.parent_id === cat.id
                      );
                      const rootMatch =
                        !q || cat.name.toLowerCase().includes(q);
                      const matchingChildren = q
                        ? allChildren.filter((c) =>
                            c.name.toLowerCase().includes(q)
                          )
                        : allChildren;
                      const shownChildren = rootMatch
                        ? allChildren
                        : matchingChildren;
                      const isExpanded =
                        Boolean(expandedParents[cat.id]) ||
                        (Boolean(q) && matchingChildren.length > 0);
                      const isRootSelected = resolvedCategoryId === cat.id;

                      return (
                        <div key={cat.id}>
                          <div className="flex items-center justify-between hover:bg-[var(--muted)]/60 transition">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedCategoryId(cat.id);
                                setCategorySearch("");
                                setPickerOpen(false);
                              }}
                              className="flex-1 px-3 py-2 text-left text-xs font-medium flex items-center gap-2.5 cursor-pointer"
                            >
                              <span
                                className="h-2.5 w-2.5 rounded-full shrink-0"
                                style={{ backgroundColor: cat.color }}
                              />
                              <span className="flex-1 truncate">
                                {cat.name}
                              </span>
                              {isRootSelected && (
                                <Check className="h-3.5 w-3.5 text-[var(--primary)] shrink-0" />
                              )}
                            </button>

                            {allChildren.length > 0 && (
                              <button
                                type="button"
                                onClick={() => toggleExpand(cat.id)}
                                aria-label={`Tampilkan sub-kategori ${cat.name}`}
                                className="min-w-[56px] self-stretch px-4 py-2.5 border-l border-[var(--border)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--muted)] flex items-center justify-center gap-1 transition cursor-pointer"
                              >
                                <span className="text-[11px] font-medium">
                                  {allChildren.length}
                                </span>
                                {isExpanded ? (
                                  <ChevronDown className="h-4 w-4" />
                                ) : (
                                  <ChevronRight className="h-4 w-4" />
                                )}
                              </button>
                            )}
                          </div>

                          {shownChildren.length > 0 && isExpanded && (
                            <div className="bg-[var(--muted)]/35 border-t border-[var(--border)] divide-y divide-[var(--border)]/60">
                              {shownChildren.map((sub) => {
                                const isSubSelected =
                                  resolvedCategoryId === sub.id;
                                return (
                                  <button
                                    key={sub.id}
                                    type="button"
                                    onClick={() => {
                                      setSelectedCategoryId(sub.id);
                                      setCategorySearch("");
                                      setPickerOpen(false);
                                    }}
                                    className="w-full pl-8 pr-3 py-2 text-left text-xs flex items-center justify-between gap-2 hover:bg-[var(--muted)] transition cursor-pointer"
                                  >
                                    <span className="truncate">{sub.name}</span>
                                    {isSubSelected && (
                                      <Check className="h-3.5 w-3.5 text-[var(--primary)] shrink-0" />
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    });
                  })()}
                </div>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--muted-foreground)] mb-1.5">
              Tanggal &amp; Jam (24 Jam)
            </label>
            <DateTimePicker
              value={occurredAtDate}
              onChange={setOccurredAtDate}
            />
          </div>

          {/* Catatan multi-line */}
          <div>
            <label className="block text-xs font-medium text-[var(--muted-foreground)] mb-1.5">
              Catatan (Opsional)
            </label>
            <textarea
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Contoh: Makan siang nasi padang&#10;Tambah es teh manis"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--border)] bg-[var(--background)] text-sm resize-y focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-[var(--border)] text-xs font-medium hover:bg-[var(--muted)] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] hover:opacity-90 disabled:opacity-60 text-xs font-semibold flex items-center gap-2 cursor-pointer"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {saving ? "Menyimpan..." : "Simpan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
