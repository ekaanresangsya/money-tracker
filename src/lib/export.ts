import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { formatCurrency, formatDateTime } from "@/lib/format";
import type { Category, TransactionWithCategory } from "@/types/database";

interface ExportOptions {
  transactions: TransactionWithCategory[];
  categories: Category[];
  periodLabel: string;
  userEmail: string;
  totalIncome: number;
  totalExpense: number;
  netBalance: number;
}

function buildFileSlug(periodLabel: string): string {
  return periodLabel
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function resolveCategoryLabels(
  tx: TransactionWithCategory,
  categoryMap: Map<string, Category>
): { categoryName: string; subcategoryName: string } {
  const cat = tx.category;
  if (!cat) {
    return { categoryName: "Tanpa Kategori", subcategoryName: "-" };
  }
  if (cat.parent_id) {
    const parent = categoryMap.get(cat.parent_id);
    return {
      categoryName: parent?.name ?? cat.name,
      subcategoryName: parent ? cat.name : "-",
    };
  }
  return { categoryName: cat.name, subcategoryName: "-" };
}

export function exportToExcel({
  transactions,
  categories,
  periodLabel,
  totalIncome,
  totalExpense,
  netBalance,
}: ExportOptions): void {
  const categoryMap = new Map(categories.map((c) => [c.id, c]));

  const rows = transactions.map((tx) => {
    const { categoryName, subcategoryName } = resolveCategoryLabels(
      tx,
      categoryMap
    );
    return {
      "Tanggal & Jam": formatDateTime(tx.occurred_at),
      Tipe: tx.type === "income" ? "Pemasukan" : "Pengeluaran",
      Kategori: categoryName,
      "Sub-Kategori": subcategoryName,
      Catatan: tx.note ?? "-",
      Nominal: Number(tx.amount),
    };
  });

  const summaryRows = [
    { Keterangan: "Periode", Nilai: periodLabel },
    { Keterangan: "Total Pemasukan", Nilai: totalIncome },
    { Keterangan: "Total Pengeluaran", Nilai: totalExpense },
    { Keterangan: "Selisih Bersih", Nilai: netBalance },
    { Keterangan: "Jumlah Transaksi", Nilai: transactions.length },
  ];

  const wb = XLSX.utils.book_new();
  const wsTx = XLSX.utils.json_to_sheet(rows);
  wsTx["!cols"] = [
    { wch: 20 },
    { wch: 14 },
    { wch: 22 },
    { wch: 22 },
    { wch: 30 },
    { wch: 16 },
  ];

  const wsSummary = XLSX.utils.json_to_sheet(summaryRows);
  wsSummary["!cols"] = [{ wch: 22 }, { wch: 28 }];

  XLSX.utils.book_append_sheet(wb, wsTx, "Transaksi");
  XLSX.utils.book_append_sheet(wb, wsSummary, "Ringkasan");

  XLSX.writeFile(wb, `money-tracker-${buildFileSlug(periodLabel)}.xlsx`);
}

export function exportToPdf({
  transactions,
  categories,
  periodLabel,
  userEmail,
  totalIncome,
  totalExpense,
  netBalance,
}: ExportOptions): void {
  const categoryMap = new Map(categories.map((c) => [c.id, c]));
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

  doc.setFontSize(16);
  doc.setTextColor(15, 23, 42);
  doc.text("Laporan Keuangan - Money Tracker", 14, 18);

  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text(`Periode: ${periodLabel}`, 14, 25);
  doc.text(`Akun: ${userEmail}`, 14, 30);

  autoTable(doc, {
    startY: 35,
    head: [["Total Pemasukan", "Total Pengeluaran", "Selisih Bersih"]],
    body: [
      [
        formatCurrency(totalIncome),
        formatCurrency(totalExpense),
        formatCurrency(netBalance),
      ],
    ],
    theme: "grid",
    headStyles: { fillColor: [5, 150, 105], fontSize: 9 },
    styles: { fontSize: 10, fontStyle: "bold" },
  });

  const lastY =
    (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable
      ?.finalY ?? 55;

  const tableRows = transactions.map((tx) => {
    const { categoryName, subcategoryName } = resolveCategoryLabels(
      tx,
      categoryMap
    );
    const catDisplay =
      subcategoryName !== "-"
        ? `${categoryName} • ${subcategoryName}`
        : categoryName;

    return [
      formatDateTime(tx.occurred_at),
      tx.type === "income" ? "Pemasukan" : "Pengeluaran",
      catDisplay,
      tx.note ?? "-",
      `${tx.type === "income" ? "+" : "-"}${formatCurrency(Number(tx.amount))}`,
    ];
  });

  autoTable(doc, {
    startY: lastY + 8,
    head: [["Tanggal & Jam", "Tipe", "Kategori", "Catatan", "Nominal"]],
    body: tableRows,
    theme: "striped",
    headStyles: { fillColor: [15, 23, 42], fontSize: 8.5 },
    styles: { fontSize: 8.5, cellPadding: 2.5 },
    columnStyles: {
      4: { halign: "right" },
    },
  });

  doc.save(`money-tracker-${buildFileSlug(periodLabel)}.pdf`);
}
