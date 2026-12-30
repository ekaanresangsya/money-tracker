"use client";

import { useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
  AreaChart,
  Area,
} from "recharts";
import { formatCurrency } from "@/lib/format";
import type {
  Category,
  PeriodFilter,
  TransactionType,
  TransactionWithCategory,
} from "@/types/database";

interface OverviewChartsProps {
  transactions: TransactionWithCategory[];
  categories: Category[];
  period: PeriodFilter;
  referenceDate: Date;
}

interface CategoryAggregate {
  name: string;
  color: string;
  expense: number;
  income: number;
}

interface TrendPoint {
  label: string;
  income: number;
  expense: number;
}

const WEEKDAY_LABELS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
const MONTH_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

function formatCompactAxis(val: number): string {
  if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(1)}jt`;
  if (val >= 1_000) return `${(val / 1_000).toFixed(0)}rb`;
  return String(val);
}

function buildCashflowTrend(
  transactions: TransactionWithCategory[],
  period: PeriodFilter,
  referenceDate: Date
): TrendPoint[] {
  let points: TrendPoint[] = [];

  if (period === "daily") {
    points = Array.from({ length: 24 }, (_, h) => ({
      label: `${String(h).padStart(2, "0")}:00`,
      income: 0,
      expense: 0,
    }));
    for (const tx of transactions) {
      const h = new Date(tx.occurred_at).getHours();
      const amt = Number(tx.amount);
      if (tx.type === "income") points[h].income += amt;
      else points[h].expense += amt;
    }
    return points;
  }

  if (period === "weekly") {
    points = WEEKDAY_LABELS.map((label) => ({ label, income: 0, expense: 0 }));
    for (const tx of transactions) {
      const day = new Date(tx.occurred_at).getDay();
      const idx = day === 0 ? 6 : day - 1;
      const amt = Number(tx.amount);
      if (tx.type === "income") points[idx].income += amt;
      else points[idx].expense += amt;
    }
    return points;
  }

  if (period === "monthly") {
    const daysInMonth = new Date(
      referenceDate.getFullYear(),
      referenceDate.getMonth() + 1,
      0
    ).getDate();
    points = Array.from({ length: daysInMonth }, (_, i) => ({
      label: String(i + 1),
      income: 0,
      expense: 0,
    }));
    for (const tx of transactions) {
      const dateIdx = new Date(tx.occurred_at).getDate() - 1;
      if (points[dateIdx]) {
        const amt = Number(tx.amount);
        if (tx.type === "income") points[dateIdx].income += amt;
        else points[dateIdx].expense += amt;
      }
    }
    return points;
  }

  // yearly
  points = MONTH_LABELS.map((label) => ({ label, income: 0, expense: 0 }));
  for (const tx of transactions) {
    const m = new Date(tx.occurred_at).getMonth();
    const amt = Number(tx.amount);
    if (tx.type === "income") points[m].income += amt;
    else points[m].expense += amt;
  }
  return points;
}

const TREND_SUBTITLES: Record<PeriodFilter, string> = {
  daily: "Pola pemasukan dan pengeluaran per jam hari ini",
  weekly: "Pola pemasukan dan pengeluaran dari Senin hingga Minggu",
  monthly: "Pola pemasukan dan pengeluaran per tanggal dalam bulan ini",
  yearly: "Pola pemasukan dan pengeluaran per bulan sepanjang tahun",
};

export function OverviewCharts({
  transactions,
  categories,
  period,
  referenceDate,
}: OverviewChartsProps) {
  const [pieType, setPieType] = useState<TransactionType>("expense");

  const categoryMap = new Map(categories.map((c) => [c.id, c]));
  const map = new Map<string, CategoryAggregate>();
  for (const tx of transactions) {
    const cat = tx.category;
    const parentCat = cat?.parent_id ? categoryMap.get(cat.parent_id) : undefined;
    const key = parentCat?.name ?? cat?.name ?? "Tanpa Kategori";
    const color = parentCat?.color ?? cat?.color ?? "#64748b";
    const existing = map.get(key) ?? {
      name: key,
      color,
      expense: 0,
      income: 0,
    };
    const amount = Number(tx.amount);
    if (tx.type === "expense") {
      existing.expense += amount;
    } else {
      existing.income += amount;
    }
    map.set(key, existing);
  }

  const barData = Array.from(map.values()).sort(
    (a, b) => b.expense + b.income - (a.expense + a.income)
  );

  const pieData = barData
    .map((item) => ({
      name: item.name,
      value: pieType === "expense" ? item.expense : item.income,
      color: item.color,
    }))
    .filter((item) => item.value > 0)
    .sort((a, b) => b.value - a.value);

  const totalPie = pieData.reduce((acc, item) => acc + item.value, 0);
  const trendData = buildCashflowTrend(transactions, period, referenceDate);

  if (transactions.length === 0) {
    return (
      <div className="rounded-xl bg-[var(--card)] border border-[var(--border)] p-8 text-center">
        <p className="text-sm text-[var(--muted-foreground)]">
          Grafik akan muncul setelah ada transaksi pada periode ini.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Time-Series Trend Chart: Tren Arus Kas */}
      <div className="rounded-xl bg-[var(--card)] border border-[var(--border)] p-5">
        <div className="mb-4">
          <h3 className="text-sm font-semibold">Tren Arus Kas</h3>
          <p className="text-xs text-[var(--muted-foreground)]">
            {TREND_SUBTITLES[period]}
          </p>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={trendData}
              margin={{ top: 8, right: 12, left: 4, bottom: 4 }}
            >
              <defs>
                <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor="var(--chart-income)"
                    stopOpacity={0.28}
                  />
                  <stop
                    offset="95%"
                    stopColor="var(--chart-income)"
                    stopOpacity={0}
                  />
                </linearGradient>
                <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor="var(--chart-expense)"
                    stopOpacity={0.28}
                  />
                  <stop
                    offset="95%"
                    stopColor="var(--chart-expense)"
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="var(--border)"
                opacity={0.7}
              />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                interval={period === "monthly" || period === "daily" ? 2 : 0}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                tickFormatter={formatCompactAxis}
              />
              <Tooltip
                formatter={(value) => formatCurrency(Number(value ?? 0))}
                contentStyle={{
                  backgroundColor: "var(--card)",
                  borderRadius: "8px",
                  border: "1px solid var(--border)",
                  fontSize: "12px",
                }}
              />
              <Legend wrapperStyle={{ fontSize: "12px" }} />
              <Area
                type="monotone"
                dataKey="income"
                name="Pemasukan"
                stroke="var(--chart-income)"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#incomeGrad)"
              />
              <Area
                type="monotone"
                dataKey="expense"
                name="Pengeluaran"
                stroke="var(--chart-expense)"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#expenseGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Bar Chart: Pengeluaran vs Pemasukan per Kategori */}
        <div className="rounded-xl bg-[var(--card)] border border-[var(--border)] p-5">
          <div className="mb-4">
            <h3 className="text-sm font-semibold">
              Pengeluaran &amp; Pemasukan per Kategori
            </h3>
            <p className="text-xs text-[var(--muted-foreground)]">
              Perbandingan nominal tiap kategori pada periode terpilih
            </p>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={barData}
                margin={{ top: 8, right: 12, left: 4, bottom: 8 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--border)"
                  opacity={0.7}
                />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
                  interval={0}
                  angle={barData.length > 4 ? -18 : 0}
                  textAnchor={barData.length > 4 ? "end" : "middle"}
                  height={barData.length > 4 ? 54 : 30}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                  tickFormatter={formatCompactAxis}
                />
                <Tooltip
                  formatter={(value) => formatCurrency(Number(value ?? 0))}
                  contentStyle={{
                    backgroundColor: "var(--card)",
                    borderRadius: "8px",
                    border: "1px solid var(--border)",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Bar
                  dataKey="expense"
                  name="Pengeluaran"
                  fill="var(--chart-expense)"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="income"
                  name="Pemasukan"
                  fill="var(--chart-income)"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie/Donut Chart: Proporsi per Kategori */}
        <div className="rounded-xl bg-[var(--card)] border border-[var(--border)] p-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-sm font-semibold">Proporsi per Kategori</h3>
              <p className="text-xs text-[var(--muted-foreground)]">
                Distribusi persentase kategori
              </p>
            </div>
            <div className="inline-flex rounded-lg bg-[var(--muted)] p-1">
              <button
                type="button"
                onClick={() => setPieType("expense")}
                className={`px-3 py-1 rounded-md text-xs font-medium transition cursor-pointer ${
                  pieType === "expense"
                    ? "bg-[var(--primary)] text-[var(--primary-foreground)] shadow-xs"
                    : "text-[var(--muted-foreground)]"
                }`}
              >
                Pengeluaran
              </button>
              <button
                type="button"
                onClick={() => setPieType("income")}
                className={`px-3 py-1 rounded-md text-xs font-medium transition cursor-pointer ${
                  pieType === "income"
                    ? "bg-[var(--primary)] text-[var(--primary-foreground)] shadow-xs"
                    : "text-[var(--muted-foreground)]"
                }`}
              >
                Pemasukan
              </button>
            </div>
          </div>

          {pieData.length === 0 ? (
            <div className="h-72 flex items-center justify-center text-sm text-[var(--muted-foreground)]">
              Belum ada {pieType === "expense" ? "pengeluaran" : "pemasukan"}{" "}
              pada periode ini.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={84}
                      paddingAngle={3}
                    >
                      {pieData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value) => formatCurrency(Number(value ?? 0))}
                      contentStyle={{
                        backgroundColor: "var(--card)",
                        borderRadius: "8px",
                        border: "1px solid var(--border)",
                        fontSize: "12px",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                {pieData.map((item) => {
                  const pct =
                    totalPie > 0
                      ? ((item.value / totalPie) * 100).toFixed(1)
                      : "0";
                  return (
                    <div
                      key={item.name}
                      className="flex items-center justify-between text-xs gap-2"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="h-2.5 w-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="truncate">{item.name}</span>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="font-semibold tabular-nums">
                          {formatCurrency(item.value)}
                        </span>
                        <span className="text-[var(--muted-foreground)] ml-1.5">
                          ({pct}%)
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
