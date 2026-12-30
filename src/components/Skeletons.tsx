export function SummaryCardsSkeleton() {
  return (
    <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 animate-pulse">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5"
        >
          <div className="flex items-center justify-between">
            <div className="h-3.5 w-28 rounded-md bg-slate-200 dark:bg-slate-800" />
            <div className="h-8 w-8 rounded-lg bg-slate-200 dark:bg-slate-800" />
          </div>
          <div className="h-7 w-40 rounded-lg bg-slate-200 dark:bg-slate-800 mt-3" />
        </div>
      ))}
    </section>
  );
}

export function ChartsSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Trend Chart Skeleton */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
        <div className="h-4 w-36 rounded-md bg-slate-200 dark:bg-slate-800 mb-2" />
        <div className="h-3 w-64 rounded-md bg-slate-100 dark:bg-slate-800/70 mb-5" />
        <div className="h-64 w-full rounded-xl bg-slate-100 dark:bg-slate-800/60" />
      </div>

      {/* Category Bar & Donut Skeletons */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <div className="h-4 w-52 rounded-md bg-slate-200 dark:bg-slate-800 mb-2" />
          <div className="h-3 w-60 rounded-md bg-slate-100 dark:bg-slate-800/70 mb-5" />
          <div className="h-72 w-full rounded-xl bg-slate-100 dark:bg-slate-800/60" />
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between mb-5">
            <div>
              <div className="h-4 w-40 rounded-md bg-slate-200 dark:bg-slate-800 mb-2" />
              <div className="h-3 w-44 rounded-md bg-slate-100 dark:bg-slate-800/70" />
            </div>
            <div className="h-7 w-36 rounded-xl bg-slate-200 dark:bg-slate-800" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div className="h-48 w-48 mx-auto rounded-full bg-slate-100 dark:bg-slate-800/60" />
            <div className="space-y-3">
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} className="flex items-center justify-between gap-2">
                  <div className="h-3 w-28 rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="h-3 w-20 rounded bg-slate-200 dark:bg-slate-800" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function TransactionsListSkeleton() {
  return (
    <div className="divide-y divide-slate-100 dark:divide-slate-800 animate-pulse">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <div
          key={i}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5 px-2"
        >
          <div className="flex items-start sm:items-center gap-3 flex-1">
            <div className="h-10 w-10 rounded-xl bg-slate-200 dark:bg-slate-800 shrink-0" />
            <div className="space-y-2 flex-1">
              <div className="flex items-center gap-2">
                <div className="h-3.5 w-40 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-4 w-20 rounded-full bg-slate-100 dark:bg-slate-800/70" />
              </div>
              <div className="h-3 w-52 rounded bg-slate-100 dark:bg-slate-800/70" />
              <div className="h-2.5 w-28 rounded bg-slate-100 dark:bg-slate-800/60" />
            </div>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3 pl-13 sm:pl-0">
            <div className="h-4 w-24 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="flex items-center gap-1.5">
              <div className="h-7 w-7 rounded-lg bg-slate-100 dark:bg-slate-800" />
              <div className="h-7 w-7 rounded-lg bg-slate-100 dark:bg-slate-800" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function PageShellSkeleton({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pb-24">
      <div className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between animate-pulse">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-slate-200 dark:bg-slate-800" />
          <div className="space-y-1.5">
            <div className="h-3.5 w-28 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-2.5 w-36 rounded bg-slate-100 dark:bg-slate-800" />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-8 w-20 rounded-xl bg-slate-200 dark:bg-slate-800" />
          <div className="h-8 w-8 rounded-xl bg-slate-200 dark:bg-slate-800" />
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <div className="h-16 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 animate-pulse" />
        {children}
      </div>
    </div>
  );
}
