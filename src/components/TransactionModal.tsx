"use client";

import { useState } from "react";
import { X, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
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
      const supabase = createClient();
      const payload = {
        user_id: userId,
        type,
        amount: parsedAmount,
        category_id: resolvedSubCategoryId || resolvedRootCategoryId || null,
        occurred_at: new Date(occurredAt).toISOString(),
        note: note.trim() || null,
      };

      if (editingTransaction) {
        const { error: updateError } = await supabase
          .from("transactions")
          .update(payload)
          .eq("id", editingTransaction.id)
          .eq("user_id", userId);

        if (updateError) {
          setError(updateError.message);
          return;
        }
      } else {
        const { error: insertError } = await supabase
          .from("transactions")
          .insert(payload);

        if (insertError) {
          setError(insertError.message);
          return;
        }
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
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            {editingTransaction ? "Edit Transaksi" : "Catat Transaksi"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 p-3 text-sm text-rose-700 dark:text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => {
                setType("expense");
                setRootCategoryId("");
                setSubCategoryId("");
              }}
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
              onClick={() => {
                setType("income");
                setRootCategoryId("");
                setSubCategoryId("");
              }}
              className={`py-2 rounded-lg text-sm font-medium transition cursor-pointer ${
                type === "income"
                  ? "bg-white dark:bg-slate-900 text-emerald-600 shadow-xs"
                  : "text-slate-600 dark:text-slate-400"
              }`}
            >
              Pemasukan
            </button>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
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
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Kategori
            </label>
            <select
              value={resolvedRootCategoryId}
              onChange={(e) => {
                setRootCategoryId(e.target.value);
                setSubCategoryId("");
              }}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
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
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Sub-Kategori{" "}
                <span className="text-xs font-normal text-slate-400">
                  (Opsional)
                </span>
              </label>
              <select
                value={resolvedSubCategoryId}
                onChange={(e) => setSubCategoryId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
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
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Tanggal & Jam
            </label>
            <input
              type="datetime-local"
              required
              value={occurredAt}
              onChange={(e) => setOccurredAt(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Catatan (Opsional)
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Contoh: Makan siang nasi padang"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-sm font-medium flex items-center gap-2 cursor-pointer"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {saving ? "Menyimpan..." : "Simpan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
