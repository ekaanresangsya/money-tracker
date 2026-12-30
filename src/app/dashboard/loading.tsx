import { Loader2 } from "lucide-react";

export default function DashboardLoading() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-300">
      <Loader2 className="h-7 w-7 animate-spin text-emerald-600" />
      <p className="text-sm font-medium">Memuat dashboard...</p>
    </div>
  );
}
