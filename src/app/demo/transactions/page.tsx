import { loadDemoTrackerData } from "@/lib/supabase/tracker-server";
import { TransactionsClient } from "@/components/TransactionsClient";

export default function DemoTransactionsPage() {
  const { userId, userEmail, categories, preferences } =
    loadDemoTrackerData();

  return (
    <TransactionsClient
      userId={userId}
      userEmail={userEmail}
      initialCategories={categories}
      initialPreferences={preferences}
    />
  );
}
