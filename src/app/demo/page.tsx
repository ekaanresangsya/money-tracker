import { loadDemoTrackerData } from "@/lib/supabase/tracker-server";
import { DashboardClient } from "@/components/DashboardClient";

export default function DemoDashboardPage() {
  const { userId, userEmail, categories, budgets, preferences } =
    loadDemoTrackerData();

  return (
    <DashboardClient
      userId={userId}
      userEmail={userEmail}
      initialCategories={categories}
      initialBudgets={budgets}
      initialPreferences={preferences}
    />
  );
}
