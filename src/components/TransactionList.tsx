"use client";

import { Pencil, Trash2, Clock } from "lucide-react";
import { formatCurrency, formatDateTime } from "@/lib/format";
import type { Category, TransactionWithCategory } from "@/types/database";

interface TransactionListProps {
  transactions: TransactionWithCategory[];
  categories: Category[];
  onEdit: (tx: TransactionWithCategory) => void;
  onDelete: (id: string) => void;
}

export function TransactionList({
  transactions,
  categories,
  onEdit,
  onDelete,
}: TransactionListProps) {
  if (transactions.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-[#d9d4c7] dark:border-zinc-700 p-10 text-center">
        <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Belum ada transaksi pada periode ini
        </p>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
          Klik tombol &ldquo;Catat&rdquo; di tengah menu bawah untuk mulai mencatat.
        </p>
      </div>
    );
  }

  const categoryMap = new Map(categories.map((c) => [c.id, c]));

  return (
    <div className="divide-y divide-[#eeeae0] dark:divide-zinc-800">
      {transactions.map((tx) => {
        const isExpense = tx.type === "expense";
        const cat = tx.category;
        const parentCat = cat?.parent_id
          ? categoryMap.get(cat.parent_id)
          : undefined;
        const primaryName = parentCat?.name ?? cat?.name ?? "Tanpa Kategori";
        const subName = parentCat ? cat?.name : undefined;
        const categoryColor = parentCat?.color ?? cat?.color ?? "#64748b";

        return (
          <div
            key={tx.id}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4 py-3.5 px-2 hover:bg-[#faf8f4] dark:hover:bg-zinc-800/40 rounded-lg transition"
          >
            <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
              <div
                className="h-9 w-9 rounded-lg flex items-center justify-center shrink-0 text-white font-semibold text-xs"
                style={{ backgroundColor: categoryColor }}
              >
                {primaryName.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 break-words">
                    {primaryName}
                    {subName ? (
                      <span className="font-normal text-zinc-500 dark:text-zinc-400">
                        {" "}
                        &bull; {subName}
                      </span>
                    ) : null}
                  </p>
                  <span
                    className={`text-[11px] px-2 py-0.5 rounded-md font-medium shrink-0 ${
                      isExpense
                        ? "bg-orange-50 dark:bg-orange-950/40 text-orange-700 dark:text-orange-400"
                        : "bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-400"
                    }`}
                  >
                    {isExpense ? "Pengeluaran" : "Pemasukan"}
                  </span>
                </div>
                {tx.note && (
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 break-words mt-0.5">
                    {tx.note}
                  </p>
                )}
                <p className="text-[11px] text-zinc-400 dark:text-zinc-500 flex items-center gap-1 mt-1">
                  <Clock className="h-3 w-3 shrink-0" />
                  {formatDateTime(tx.occurred_at)}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-3 pl-12 sm:pl-0 shrink-0">
              <span
                className={`text-sm font-bold tabular-nums ${
                  isExpense
                    ? "text-orange-700 dark:text-orange-400"
                    : "text-teal-700 dark:text-teal-400"
                }`}
              >
                {isExpense ? "-" : "+"}
                {formatCurrency(Number(tx.amount))}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onEdit(tx)}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 hover:bg-[#f2efe8] dark:hover:bg-zinc-800 cursor-pointer"
                  title="Edit"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(tx.id)}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-orange-700 hover:bg-orange-50 dark:hover:bg-orange-950/40 cursor-pointer"
                  title="Hapus"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
