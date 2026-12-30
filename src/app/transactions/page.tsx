import { Suspense } from "react";
import { loadTrackerPageData } from "@/lib/supabase/tracker-server";
import { TransactionsClient } from "@/components/TransactionsClient";

async function TransactionsContent() {
  const { userId, userEmail, categories, preferences } =
    await loadTrackerPageData();

  return (
    <TransactionsClient
      userId={userId}
      userEmail={userEmail}
      initialCategories={categories}
      initialPreferences={preferences}
    />
  );
}

export default function TransactionsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[var(--background)] text-sm text-[var(--muted-foreground)]">
          Memuat transaksi...
        </div>
      }
    >
      <TransactionsContent />
    </Suspense>
  );
}
