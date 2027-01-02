import { Suspense } from "react";
import { loadTrackerPageData } from "@/lib/supabase/tracker-server";
import { DashboardClient } from "@/components/DashboardClient";

async function DashboardContent() {
  const {
    userId,
    userEmail,
    categories,
    budgets,
    preferences,
    initialTransactions,
    initialMonthlyTransactions,
    initialCarryOver,
    initialMonthlyCarryOver,
  } = await loadTrackerPageData();

  return (
    <DashboardClient
      userId={userId}
      userEmail={userEmail}
      initialCategories={categories}
      initialBudgets={budgets}
      initialPreferences={preferences}
      initialTransactions={initialTransactions}
      initialMonthlyTransactions={initialMonthlyTransactions}
      initialCarryOver={initialCarryOver}
      initialMonthlyCarryOver={initialMonthlyCarryOver}
    />
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[var(--background)] text-sm text-[var(--muted-foreground)]">
          Memuat dashboard...
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
