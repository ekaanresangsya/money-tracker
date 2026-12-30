"use client";

import { useState } from "react";
import { X, Loader2 } from "lucide-react";
import { toLocalDateTimeInputValue } from "@/lib/format";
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

export function TransactionModal({
  isOpen,
  onClose,
  onSaved,
  categories,
  userId,
  editingTransaction,
}: TransactionModalProps) {
  const initialCategory = editingTransaction?.category_id
    ? categories.find((c) => c.id === editingTransaction.category_id)
    : undefined;

  const [type, setType] = useState<TransactionType>(
    editingTransaction?.type ?? "expense"
  );
  const [amount, setAmount] = useState<string>(
    editingTransaction ? String(editingTransaction.amount) : ""
  );
  const [rootCategoryId, setRootCategoryId] = useState<string>(
    initialCategory?.parent_id ?? initialCategory?.id ?? ""
  );
  const [subCategoryId, setSubCategoryId] = useState<string>(
    initialCategory?.parent_id ? initialCategory.id : ""
  );
  const [occurredAt, setOccurredAt] = useState<string>(
    editingTransaction
      ? toLocalDateTimeInputValue(editingTransaction.occurred_at)
      : toLocalDateTimeInputValue(new Date())
  );
  const [note, setNote] = useState<string>(editingTransaction?.note ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const rootCategories = categories.filter(
    (c) => c.type === type && c.parent_id === null
  );
  const resolvedRootCategoryId =
    rootCategories.find((c) => c.id === rootCategoryId)?.id ??
    rootCategories[0]?.id ??
    "";

  const childCategories = categories.filter(
    (c) => c.parent_id === resolvedRootCategoryId
  );
  const resolvedSubCategoryId =
    childCategories.find((c) => c.id === subCategoryId)?.id ?? "";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const parsedAmount = Number(amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError("Nominal harus lebih dari 0.");
      return;
    }

    if (!occurredAt) {
      setError("Tanggal dan jam transaksi wajib diisi.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        type,
        amount: parsedAmount,
        category_id: resolvedSubCategoryId || resolvedRootCategoryId || null,
        occurred_at: new Date(occurredAt).toISOString(),
        note: note.trim() || null,
      };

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
      <div className="w-full max-w-md rounded-xl bg-white dark:bg-[#191b18] border border-[#e6e2d8] dark:border-zinc-800 shadow-xl p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            {editingTransaction ? "Edit Transaksi" : "Catat Transaksi"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-[#f2efe8] dark:hover:bg-zinc-800 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-lg bg-orange-50 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-800 p-3 text-xs text-orange-800 dark:text-orange-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-[#f2efe8] dark:bg-zinc-900">
            <button
              type="button"
              onClick={() => {
                setType("expense");
                setRootCategoryId("");
                setSubCategoryId("");
              }}
              className={`py-2 rounded-md text-xs font-semibold transition cursor-pointer ${
                type === "expense"
                  ? "bg-white dark:bg-zinc-800 text-orange-700 dark:text-orange-400 shadow-xs"
                  : "text-zinc-600 dark:text-zinc-400"
              }`}
            >
              Pengeluaran
            </button>
            <button
              type="button"
              onClick={() => {
                setType("income");
                setRootCategoryId("");
                setSubCategoryId("");
              }}
              className={`py-2 rounded-md text-xs font-semibold transition cursor-pointer ${
                type === "income"
                  ? "bg-white dark:bg-zinc-800 text-teal-700 dark:text-teal-400 shadow-xs"
                  : "text-zinc-600 dark:text-zinc-400"
              }`}
            >
              Pemasukan
            </button>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
              Nominal (Rp)
            </label>
            <input
              type="number"
              min="1"
              step="any"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Contoh: 25000"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#e6e2d8] dark:border-zinc-700 bg-[#faf9f6] dark:bg-zinc-900 text-zinc-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-400"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
              Kategori
            </label>
            <select
              value={resolvedRootCategoryId}
              onChange={(e) => {
                setRootCategoryId(e.target.value);
                setSubCategoryId("");
              }}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#e6e2d8] dark:border-zinc-700 bg-[#faf9f6] dark:bg-zinc-900 text-zinc-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-400"
            >
              {rootCategories.length === 0 ? (
                <option value="">Tanpa Kategori</option>
              ) : (
                rootCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))
              )}
            </select>
          </div>

          {childCategories.length > 0 && (
            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                Sub-Kategori{" "}
                <span className="text-xs font-normal text-zinc-400">
                  (Opsional)
                </span>
              </label>
              <select
                value={resolvedSubCategoryId}
                onChange={(e) => setSubCategoryId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#e6e2d8] dark:border-zinc-700 bg-[#faf9f6] dark:bg-zinc-900 text-zinc-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-400"
              >
                <option value="">Hanya Kategori (Tanpa Sub-Kategori)</option>
                {childCategories.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
              Tanggal & Jam
            </label>
            <input
              type="datetime-local"
              required
              value={occurredAt}
              onChange={(e) => setOccurredAt(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#e6e2d8] dark:border-zinc-700 bg-[#faf9f6] dark:bg-zinc-900 text-zinc-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-400"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
              Catatan (Opsional)
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Contoh: Makan siang nasi padang"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#e6e2d8] dark:border-zinc-700 bg-[#faf9f6] dark:bg-zinc-900 text-zinc-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-400"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-[#e6e2d8] dark:border-zinc-700 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-[#f2efe8] dark:hover:bg-zinc-800 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-200 dark:text-zinc-900 disabled:opacity-60 text-white text-xs font-semibold flex items-center gap-2 cursor-pointer"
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
