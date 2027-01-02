"use client";

import { useState } from "react";
import { Pencil, Trash2, Clock } from "lucide-react";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { CategoryIcon } from "@/components/CategoryIcon";
import type { Category, TransactionWithCategory } from "@/types/database";

interface TransactionListProps {
  transactions: TransactionWithCategory[];
  categories: Category[];
  onEdit: (tx: TransactionWithCategory) => void;
  onDelete: (id: string) => Promise<void> | void;
}

export function TransactionList({
  transactions,
  categories,
  onEdit,
  onDelete,
}: TransactionListProps) {
  const [pendingDeleteTx, setPendingDeleteTx] =
    useState<TransactionWithCategory | null>(null);
  const [deleting, setDeleting] = useState(false);
  if (transactions.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-[var(--border)] p-10 text-center">
        <p className="text-sm font-medium">
          Belum ada transaksi pada periode ini
        </p>
        <p className="text-xs text-[var(--muted-foreground)] mt-1">
          Klik tombol &ldquo;Catat&rdquo; untuk mulai mencatat pengeluaran atau pemasukan.
        </p>
      </div>
    );
  }

  const categoryMap = new Map(categories.map((c) => [c.id, c]));

  return (
    <div className="divide-y divide-[var(--border)]">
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
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4 py-3.5 px-3 hover:bg-[var(--primary)]/10 rounded-xl transition"
          >
            <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
              <div
                className="h-9 w-9 rounded-xl flex items-center justify-center shrink-0 text-white shadow-xs"
                style={{ backgroundColor: categoryColor }}
              >
                <CategoryIcon
                  icon={cat?.icon ?? parentCat?.icon}
                  categoryName={subName ?? primaryName}
                  className="h-4 w-4"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-sm font-semibold break-words">
                    {primaryName}
                    {subName ? (
                      <span className="font-normal text-[var(--muted-foreground)]">
                        {" "}
                        &bull; {subName}
                      </span>
                    ) : null}
                  </p>
                  <span
                    className={`text-[11px] px-2 py-0.5 rounded-md font-medium shrink-0 ${
                      isExpense
                        ? "bg-[var(--primary)]/12 text-[var(--primary)]"
                        : "bg-teal-500/12 text-teal-700 dark:text-teal-400"
                    }`}
                  >
                    {isExpense ? "Pengeluaran" : "Pemasukan"}
                  </span>
                </div>
                {tx.note && (
                  <p className="text-xs text-[var(--muted-foreground)] break-words whitespace-pre-line mt-0.5">
                    {tx.note}
                  </p>
                )}
                <p className="text-[11px] text-[var(--muted-foreground)]/80 flex items-center gap-1 mt-1">
                  <Clock className="h-3 w-3 shrink-0" />
                  {formatDateTime(tx.occurred_at)}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-3 pl-12 sm:pl-0 shrink-0">
              <span
                className={`text-sm font-bold tabular-nums ${
                  isExpense
                    ? "text-[var(--primary)]"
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
                  className="p-1.5 rounded-lg text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--muted)] cursor-pointer"
                  title="Edit"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPendingDeleteTx(tx)}
                  className="p-1.5 rounded-lg text-[var(--muted-foreground)] hover:text-[var(--primary)] hover:bg-[var(--primary)]/10 cursor-pointer"
                  title="Hapus"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        );
      })}

      <ConfirmDialog
        isOpen={Boolean(pendingDeleteTx)}
        title="Hapus transaksi ini?"
        loading={deleting}
        onCancel={() => setPendingDeleteTx(null)}
        onConfirm={async () => {
          if (!pendingDeleteTx) return;
          setDeleting(true);
          try {
            await onDelete(pendingDeleteTx.id);
            setPendingDeleteTx(null);
          } finally {
            setDeleting(false);
          }
        }}
        description={
          pendingDeleteTx ? (
            <>
              Transaksi{" "}
              <strong className="text-[var(--foreground)]">
                {pendingDeleteTx.type === "expense" ? "-" : "+"}
                {formatCurrency(Number(pendingDeleteTx.amount))}
              </strong>{" "}
              ({formatDateTime(pendingDeleteTx.occurred_at)}) akan dihapus secara
              permanen.
            </>
          ) : null
        }
      />
    </div>
  );
}
