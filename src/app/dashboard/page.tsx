import { Suspense } from "react";
import { loadTrackerPageData } from "@/lib/supabase/tracker-server";
import { DashboardClient } from "@/components/DashboardClient";

async function DashboardContent() {
  const { userId, userEmail, categories } = await loadTrackerPageData();

  return (
    <DashboardClient
      userId={userId}
      userEmail={userEmail}
      initialCategories={categories}
    />
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 text-sm text-slate-500">
          Memuat dashboard...
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
