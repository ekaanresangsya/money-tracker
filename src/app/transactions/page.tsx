import { Suspense } from "react";
import { loadTrackerPageData } from "@/lib/supabase/tracker-server";
import { TransactionsClient } from "@/components/TransactionsClient";

async function TransactionsContent() {
  const { userId, userEmail, categories } = await loadTrackerPageData();

  return (
    <TransactionsClient
      userId={userId}
      userEmail={userEmail}
      initialCategories={categories}
    />
  );
}

export default function TransactionsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 text-sm text-slate-500">
          Memuat transaksi...
        </div>
      }
    >
      <TransactionsContent />
    </Suspense>
  );
}
