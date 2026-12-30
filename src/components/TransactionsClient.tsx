"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { DayPicker, type DateRange } from "react-day-picker";
import { id as idLocale } from "date-fns/locale/id";
import {
  Search,
  FileSpreadsheet,
  FileText,
  ChevronDown,
  Check,
  Filter,
  Tag,
  CalendarRange,
  X,
} from "lucide-react";
import { formatCurrency, formatPeriodLabel } from "@/lib/format";
import { exportToExcel, exportToPdf } from "@/lib/export";
import { useTrackerPeriodData } from "@/hooks/useTrackerPeriodData";
import { AppShell } from "@/components/AppShell";
import { PeriodBar } from "@/components/PeriodBar";
import { TransactionList } from "@/components/TransactionList";
import { TransactionsListSkeleton } from "@/components/Skeletons";
import type {
  Category,
  TransactionType,
  TransactionWithCategory,
  UserPreferences,
} from "@/types/database";

interface TransactionsClientProps {
  userId: string;
  userEmail: string;
  initialCategories: Category[];
  initialPreferences: UserPreferences;
  initialTransactions?: TransactionWithCategory[];
  initialMonthlyTransactions?: TransactionWithCategory[];
}

function formatShortDate(d: Date): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(d);
}

export function TransactionsClient({
  userId,
  userEmail,
  initialCategories,
  initialPreferences,
  initialTransactions,
  initialMonthlyTransactions,
}: TransactionsClientProps) {
  const {
    period,
    setPeriod,
    referenceDate,
    setReferenceDate,
    customRange,
    setCustomRange,
    categories,
    transactions,
    loading,
    fetchCategories,
    fetchTransactions,
    deleteTransaction,
  } = useTrackerPeriodData(
    userId,
    initialCategories,
    initialPreferences.last_period,
    initialTransactions,
    initialMonthlyTransactions
  );

  const [typeFilter, setTypeFilter] = useState<"all" | TransactionType>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [filterOpen, setFilterOpen] = useState(false);
  const [catFilterOpen, setCatFilterOpen] = useState(false);
  const [rangePickerOpen, setRangePickerOpen] = useState(false);
  const [draftRange, setDraftRange] = useState<DateRange | undefined>(undefined);

  const filterRef = useRef<HTMLDivElement>(null);
  const catFilterRef = useRef<HTMLDivElement>(null);
  const rangeRef = useRef<HTMLDivElement>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<TransactionWithCategory | null>(
    null
  );
  const [isCatModalOpen, setIsCatModalOpen] = useState(false);

  useEffect(() => {
    if (!filterOpen && !catFilterOpen && !rangePickerOpen) return;
    function handleOutside(e: MouseEvent) {
      const target = e.target as Node;
      if (filterRef.current && !filterRef.current.contains(target)) {
        setFilterOpen(false);
      }
      if (catFilterRef.current && !catFilterRef.current.contains(target)) {
        setCatFilterOpen(false);
      }
      if (rangeRef.current && !rangeRef.current.contains(target)) {
        setRangePickerOpen(false);
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setFilterOpen(false);
        setCatFilterOpen(false);
        setRangePickerOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [filterOpen, catFilterOpen, rangePickerOpen]);

  const filteredTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const catMap = new Map(categories.map((c) => [c.id, c]));
    return transactions.filter((tx) => {
      if (typeFilter !== "all" && tx.type !== typeFilter) return false;
      if (categoryFilter !== "all") {
        const matchesDirect = tx.category_id === categoryFilter;
        const matchesParent = tx.category?.parent_id === categoryFilter;
        if (!matchesDirect && !matchesParent) return false;
      }
      if (!q) return true;
      const catName = tx.category?.name?.toLowerCase() ?? "";
      const parentName = tx.category?.parent_id
        ? catMap.get(tx.category.parent_id)?.name?.toLowerCase() ?? ""
        : "";
      const note = tx.note?.toLowerCase() ?? "";
      return catName.includes(q) || parentName.includes(q) || note.includes(q);
    });
  }, [transactions, categories, typeFilter, categoryFilter, searchQuery]);

  const filteredTotals = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const tx of filteredTransactions) {
      const amt = Number(tx.amount);
      if (tx.type === "income") income += amt;
      else expense += amt;
    }
    return {
      income,
      expense,
      net: income - expense,
    };
  }, [filteredTransactions]);

  const activePeriodLabel = customRange
    ? `${formatShortDate(customRange.start)} – ${formatShortDate(
        customRange.end
      )}`
    : formatPeriodLabel(period, referenceDate);

  const selectedCatObj =
    categoryFilter === "all"
      ? null
      : categories.find((c) => c.id === categoryFilter) ?? null;

  const rootCategories = categories.filter((c) => c.parent_id === null);

  return (
    <AppShell
      userId={userId}
      userEmail={userEmail}
      categories={categories}
      preferences={initialPreferences}
      isTxModalOpen={isTxModalOpen}
      editingTx={editingTx}
      isCatModalOpen={isCatModalOpen}
      onOpenNewTx={() => {
        setEditingTx(null);
        setIsTxModalOpen(true);
      }}
      onCloseTxModal={() => {
        setIsTxModalOpen(false);
        setEditingTx(null);
      }}
      onOpenCatModal={() => setIsCatModalOpen(true)}
      onCloseCatModal={() => setIsCatModalOpen(false)}
      onTxSaved={fetchTransactions}
      onCategoriesUpdated={() => {
        fetchCategories();
        fetchTransactions();
      }}
    >
      {customRange ? (
        <section className="flex flex-wrap items-center justify-between gap-3 bg-[var(--card)] border border-[var(--border)] rounded-xl p-3">
          <div className="flex items-center gap-2 text-xs">
            <CalendarRange className="h-4 w-4 text-[var(--primary)]" />
            <span className="text-[var(--muted-foreground)]">
              Rentang kustom:
            </span>
            <span className="font-semibold">{activePeriodLabel}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              setDraftRange(undefined);
              setCustomRange(null);
            }}
            className="px-2.5 py-1 rounded-lg border border-[var(--border)] text-xs font-medium hover:bg-[var(--muted)] flex items-center gap-1 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
            Kembali ke Periode
          </button>
        </section>
      ) : (
        <PeriodBar
          period={period}
          referenceDate={referenceDate}
          onPeriodChange={setPeriod}
          onDateChange={setReferenceDate}
        />
      )}

      <section className="rounded-xl bg-[var(--card)] border border-[var(--border)] p-5">
        <div className="flex flex-col gap-3 mb-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold">
                Riwayat Transaksi ({filteredTransactions.length})
              </h2>
              <p className="text-xs text-[var(--muted-foreground)]">
                Masuk:{" "}
                <span className="font-medium text-teal-600 dark:text-teal-400">
                  {formatCurrency(filteredTotals.income)}
                </span>{" "}
                &bull; Keluar:{" "}
                <span className="font-medium text-[var(--primary)]">
                  {formatCurrency(filteredTotals.expense)}
                </span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Custom Date Range Picker */}
              <div className="relative" ref={rangeRef}>
                <button
                  type="button"
                  onClick={() => setRangePickerOpen((prev) => !prev)}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition cursor-pointer ${
                    customRange
                      ? "border-[var(--primary)] bg-[var(--primary)]/10 text-[var(--primary)]"
                      : "border-[var(--border)] bg-[var(--background)] hover:bg-[var(--muted)]"
                  }`}
                >
                  <CalendarRange className="h-3.5 w-3.5" />
                  <span>Rentang Tanggal</span>
                </button>

                {rangePickerOpen && (
                  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 sm:block sm:static sm:inset-auto sm:bg-transparent sm:backdrop-blur-none sm:p-0">
                    <div className="w-full max-w-[320px] sm:w-[290px] sm:absolute sm:right-0 sm:mt-1.5 rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-xl p-3 z-30 space-y-3">
                      <DayPicker
                      mode="range"
                      selected={draftRange}
                      onSelect={setDraftRange}
                      locale={idLocale}
                      showOutsideDays
                      classNames={{
                        root: "w-full",
                        months: "relative",
                        month: "space-y-2",
                        month_caption:
                          "flex items-center justify-center h-8 text-xs font-semibold capitalize",
                        nav: "flex items-center justify-between absolute inset-x-0 top-0 h-8",
                        button_previous:
                          "p-1.5 rounded-lg hover:bg-[var(--muted)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] cursor-pointer",
                        button_next:
                          "p-1.5 rounded-lg hover:bg-[var(--muted)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] cursor-pointer",
                        month_grid: "w-full border-collapse",
                        weekdays: "grid grid-cols-7 mb-1",
                        weekday:
                          "text-[11px] font-medium text-[var(--muted-foreground)] text-center py-1",
                        week: "grid grid-cols-7",
                        day: "flex items-center justify-center p-0.5",
                        day_button:
                          "h-8 w-8 rounded-lg text-xs font-medium hover:bg-[var(--muted)] transition cursor-pointer flex items-center justify-center tabular-nums",
                        selected:
                          "[&>button]:bg-[var(--primary)] [&>button]:text-[var(--primary-foreground)] [&>button]:font-semibold",
                        range_middle:
                          "[&>button]:bg-[var(--primary)]/15 [&>button]:text-[var(--foreground)]",
                        today: "[&>button]:ring-1 [&>button]:ring-[var(--primary)]",
                        outside: "opacity-35",
                      }}
                    />
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--border)]">
                      <button
                        type="button"
                        onClick={() => {
                          setDraftRange(undefined);
                          setCustomRange(null);
                          setRangePickerOpen(false);
                        }}
                        className="px-2.5 py-1.5 rounded-lg border border-[var(--border)] text-xs font-medium hover:bg-[var(--muted)] cursor-pointer"
                      >
                        Reset
                      </button>
                        <button
                          type="button"
                          disabled={!draftRange?.from}
                          onClick={() => {
                            if (!draftRange?.from) return;
                            setCustomRange({
                              start: draftRange.from,
                              end: draftRange.to ?? draftRange.from,
                            });
                            setRangePickerOpen(false);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] disabled:opacity-40 text-xs font-semibold cursor-pointer"
                        >
                          Terapkan
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                disabled={filteredTransactions.length === 0}
                onClick={() =>
                  exportToExcel({
                    transactions: filteredTransactions,
                    categories,
                    periodLabel: activePeriodLabel,
                    userEmail,
                    totalIncome: filteredTotals.income,
                    totalExpense: filteredTotals.expense,
                    netBalance: filteredTotals.net,
                  })
                }
                className="px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--muted)] text-xs font-medium disabled:opacity-40 flex items-center gap-1.5 cursor-pointer"
                title="Export ke Excel (.xlsx)"
              >
                <FileSpreadsheet className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                Excel
              </button>

              <button
                type="button"
                disabled={filteredTransactions.length === 0}
                onClick={() =>
                  exportToPdf({
                    transactions: filteredTransactions,
                    categories,
                    periodLabel: activePeriodLabel,
                    userEmail,
                    totalIncome: filteredTotals.income,
                    totalExpense: filteredTotals.expense,
                    netBalance: filteredTotals.net,
                  })
                }
                className="px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--muted)] text-xs font-medium disabled:opacity-40 flex items-center gap-1.5 cursor-pointer"
                title="Export ke PDF (.pdf)"
              >
                <FileText className="h-3.5 w-3.5 text-[var(--primary)]" />
                PDF
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[180px]">
              <Search className="h-3.5 w-3.5 text-[var(--muted-foreground)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari catatan / kategori..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] text-xs focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
              />
            </div>

            {/* Filter Kategori Dropdown */}
            <div className="relative" ref={catFilterRef}>
              <button
                type="button"
                onClick={() => setCatFilterOpen((prev) => !prev)}
                aria-expanded={catFilterOpen}
                aria-haspopup="listbox"
                className="px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] hover:bg-[var(--muted)] text-xs font-medium flex items-center gap-2 transition cursor-pointer"
              >
                {selectedCatObj ? (
                  <span
                    className="h-2.5 w-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: selectedCatObj.color }}
                  />
                ) : (
                  <Tag className="h-3.5 w-3.5 text-[var(--muted-foreground)]" />
                )}
                <span className="max-w-[130px] truncate">
                  {selectedCatObj ? selectedCatObj.name : "Semua Kategori"}
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-[var(--muted-foreground)] transition-transform ${
                    catFilterOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {catFilterOpen && (
                <div
                  role="listbox"
                  className="absolute left-0 sm:left-auto sm:right-0 mt-1.5 w-56 max-h-72 overflow-y-auto rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-lg py-1 z-30"
                >
                  <button
                    type="button"
                    role="option"
                    aria-selected={categoryFilter === "all"}
                    onClick={() => {
                      setCategoryFilter("all");
                      setCatFilterOpen(false);
                    }}
                    className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between gap-2 hover:bg-[var(--muted)] cursor-pointer ${
                      categoryFilter === "all" ? "font-semibold" : ""
                    }`}
                  >
                    <span>Semua Kategori</span>
                    {categoryFilter === "all" && (
                      <Check className="h-3.5 w-3.5 text-[var(--primary)]" />
                    )}
                  </button>

                  {rootCategories.map((cat) => {
                    const children = categories.filter(
                      (c) => c.parent_id === cat.id
                    );
                    const isRootSelected = categoryFilter === cat.id;
                    return (
                      <div
                        key={cat.id}
                        className="border-t border-[var(--border)]/60"
                      >
                        <button
                          type="button"
                          role="option"
                          aria-selected={isRootSelected}
                          onClick={() => {
                            setCategoryFilter(cat.id);
                            setCatFilterOpen(false);
                          }}
                          className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between gap-2 hover:bg-[var(--muted)] cursor-pointer ${
                            isRootSelected ? "font-semibold" : "font-medium"
                          }`}
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <span
                              className="h-2 w-2 rounded-full shrink-0"
                              style={{ backgroundColor: cat.color }}
                            />
                            <span className="truncate">{cat.name}</span>
                          </span>
                          {isRootSelected && (
                            <Check className="h-3.5 w-3.5 text-[var(--primary)] shrink-0" />
                          )}
                        </button>
                        {children.map((sub) => {
                          const isSubSelected = categoryFilter === sub.id;
                          return (
                            <button
                              key={sub.id}
                              type="button"
                              role="option"
                              aria-selected={isSubSelected}
                              onClick={() => {
                                setCategoryFilter(sub.id);
                                setCatFilterOpen(false);
                              }}
                              className={`w-full pl-7 pr-3 py-1.5 text-left text-xs flex items-center justify-between gap-2 hover:bg-[var(--muted)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] cursor-pointer ${
                                isSubSelected
                                  ? "font-semibold text-[var(--foreground)]"
                                  : ""
                              }`}
                            >
                              <span className="truncate">{sub.name}</span>
                              {isSubSelected && (
                                <Check className="h-3.5 w-3.5 text-[var(--primary)] shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Filter Tipe Dropdown */}
            <div className="relative" ref={filterRef}>
              <button
                type="button"
                onClick={() => setFilterOpen((prev) => !prev)}
                aria-expanded={filterOpen}
                aria-haspopup="listbox"
                className="px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] hover:bg-[var(--muted)] text-xs font-medium flex items-center gap-2 transition cursor-pointer"
              >
                <Filter className="h-3.5 w-3.5 text-[var(--muted-foreground)]" />
                <span
                  className={
                    typeFilter === "expense"
                      ? "text-[var(--primary)] font-semibold"
                      : typeFilter === "income"
                      ? "text-teal-600 dark:text-teal-400 font-semibold"
                      : ""
                  }
                >
                  {typeFilter === "all"
                    ? "Semua Tipe"
                    : typeFilter === "expense"
                    ? "Pengeluaran"
                    : "Pemasukan"}
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-[var(--muted-foreground)] transition-transform ${
                    filterOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {filterOpen && (
                <div
                  role="listbox"
                  className="absolute right-0 mt-1.5 w-44 rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-lg py-1 z-30"
                >
                  {(
                    [
                      {
                        value: "all",
                        label: "Semua Tipe",
                        dotClass: "bg-[var(--muted-foreground)]",
                      },
                      {
                        value: "expense",
                        label: "Pengeluaran",
                        dotClass: "bg-[var(--primary)]",
                      },
                      {
                        value: "income",
                        label: "Pemasukan",
                        dotClass: "bg-teal-600 dark:bg-teal-400",
                      },
                    ] as const
                  ).map((opt) => {
                    const selected = typeFilter === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        onClick={() => {
                          setTypeFilter(opt.value);
                          setFilterOpen(false);
                        }}
                        className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between gap-2 hover:bg-[var(--muted)] transition cursor-pointer ${
                          selected ? "font-semibold" : ""
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span
                            className={`h-2 w-2 rounded-full ${opt.dotClass}`}
                          />
                          <span>{opt.label}</span>
                        </span>
                        {selected && (
                          <Check className="h-3.5 w-3.5 text-[var(--primary)]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {loading ? (
          <TransactionsListSkeleton />
        ) : (
          <TransactionList
            transactions={filteredTransactions}
            categories={categories}
            onEdit={(tx) => {
              setEditingTx(tx);
              setIsTxModalOpen(true);
            }}
            onDelete={deleteTransaction}
          />
        )}
      </section>
    </AppShell>
  );
}
