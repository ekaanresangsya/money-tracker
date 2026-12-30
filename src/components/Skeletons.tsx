export function SummaryCardsSkeleton() {
  return (
    <section className="rounded-xl bg-zinc-900 dark:bg-[#191b18] border border-zinc-800 overflow-hidden animate-pulse">
      <div className="p-6 sm:p-7">
        <div className="flex items-center justify-between">
          <div className="h-3 w-32 rounded bg-white/15" />
          <div className="h-8 w-8 rounded-lg bg-white/10" />
        </div>
        <div className="h-9 w-48 rounded-lg bg-white/15 mt-3" />
      </div>

      <div className="grid grid-cols-2 border-t border-white/10 bg-white/[0.03] divide-x divide-white/10">
        <div className="p-4 sm:px-7 space-y-2">
          <div className="h-3 w-20 rounded bg-white/15" />
          <div className="h-5 w-28 rounded bg-white/15" />
        </div>
        <div className="p-4 sm:px-7 space-y-2">
          <div className="h-3 w-20 rounded bg-white/15" />
          <div className="h-5 w-28 rounded bg-white/15" />
        </div>
      </div>
    </section>
  );
}

export function ChartsSkeleton() {
  return (
    <div className="space-y-5 animate-pulse">
      {/* Trend Chart Skeleton */}
      <div className="rounded-xl bg-white dark:bg-[#191b18] border border-[#e6e2d8] dark:border-zinc-800 p-5">
        <div className="h-4 w-36 rounded-md bg-[#e6e2d8] dark:bg-zinc-800 mb-2" />
        <div className="h-3 w-64 rounded-md bg-[#f2efe8] dark:bg-zinc-800/70 mb-5" />
        <div className="h-64 w-full rounded-lg bg-[#f2efe8] dark:bg-zinc-800/60" />
      </div>

      {/* Category Bar & Donut Skeletons */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-xl bg-white dark:bg-[#191b18] border border-[#e6e2d8] dark:border-zinc-800 p-5">
          <div className="h-4 w-52 rounded-md bg-[#e6e2d8] dark:bg-zinc-800 mb-2" />
          <div className="h-3 w-60 rounded-md bg-[#f2efe8] dark:bg-zinc-800/70 mb-5" />
          <div className="h-72 w-full rounded-lg bg-[#f2efe8] dark:bg-zinc-800/60" />
        </div>

        <div className="rounded-xl bg-white dark:bg-[#191b18] border border-[#e6e2d8] dark:border-zinc-800 p-5">
          <div className="flex items-center justify-between mb-5">
            <div>
              <div className="h-4 w-40 rounded-md bg-[#e6e2d8] dark:bg-zinc-800 mb-2" />
              <div className="h-3 w-44 rounded-md bg-[#f2efe8] dark:bg-zinc-800/70" />
            </div>
            <div className="h-7 w-36 rounded-lg bg-[#e6e2d8] dark:bg-zinc-800" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div className="h-48 w-48 mx-auto rounded-full bg-[#f2efe8] dark:bg-zinc-800/60" />
            <div className="space-y-3">
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} className="flex items-center justify-between gap-2">
                  <div className="h-3 w-28 rounded bg-[#e6e2d8] dark:bg-zinc-800" />
                  <div className="h-3 w-20 rounded bg-[#e6e2d8] dark:bg-zinc-800" />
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
    <div className="divide-y divide-[#eeeae0] dark:divide-zinc-800 animate-pulse">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <div
          key={i}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5 px-2"
        >
          <div className="flex items-start sm:items-center gap-3 flex-1">
            <div className="h-9 w-9 rounded-lg bg-[#e6e2d8] dark:bg-zinc-800 shrink-0" />
            <div className="space-y-2 flex-1">
              <div className="flex items-center gap-2">
                <div className="h-3.5 w-40 rounded bg-[#e6e2d8] dark:bg-zinc-800" />
                <div className="h-4 w-20 rounded-md bg-[#f2efe8] dark:bg-zinc-800/70" />
              </div>
              <div className="h-3 w-52 rounded bg-[#f2efe8] dark:bg-zinc-800/70" />
              <div className="h-2.5 w-28 rounded bg-[#f2efe8] dark:bg-zinc-800/60" />
            </div>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3 pl-12 sm:pl-0">
            <div className="h-4 w-24 rounded bg-[#e6e2d8] dark:bg-zinc-800" />
            <div className="flex items-center gap-1.5">
              <div className="h-7 w-7 rounded-lg bg-[#f2efe8] dark:bg-zinc-800" />
              <div className="h-7 w-7 rounded-lg bg-[#f2efe8] dark:bg-zinc-800" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function PageShellSkeleton({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#f7f5f0] dark:bg-[#111210] pb-28">
      <div className="h-16 bg-[#f7f5f0] dark:bg-[#111210] border-b border-[#e6e2d8] dark:border-zinc-800 px-4 sm:px-6 flex items-center justify-between animate-pulse">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-[#e6e2d8] dark:bg-zinc-800" />
          <div className="space-y-1.5">
            <div className="h-3.5 w-28 rounded bg-[#e6e2d8] dark:bg-zinc-800" />
            <div className="h-2.5 w-36 rounded bg-[#eeeae0] dark:bg-zinc-800" />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-8 w-20 rounded-lg bg-[#e6e2d8] dark:bg-zinc-800" />
          <div className="h-8 w-8 rounded-lg bg-[#e6e2d8] dark:bg-zinc-800" />
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        <div className="h-14 rounded-xl bg-white dark:bg-[#191b18] border border-[#e6e2d8] dark:border-zinc-800 animate-pulse" />
        {children}
      </div>
    </div>
  );
}
