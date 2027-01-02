export function SummaryCardsSkeleton() {
  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-4 animate-pulse">
      <div className="lg:col-span-5 rounded-2xl bg-[var(--card)] border border-[var(--border)] p-5">
        <div className="flex items-center justify-between">
          <div className="h-4 w-32 rounded-lg bg-[var(--muted)]" />
          <div className="h-5 w-16 rounded-full bg-[var(--muted)]" />
        </div>
        <div className="h-9 w-48 rounded-lg bg-[var(--muted)] mt-5" />
        <div className="h-3 w-40 rounded bg-[var(--muted)]/70 mt-2.5" />
      </div>

      <div className="lg:col-span-7 grid grid-cols-2 gap-3.5 sm:gap-4">
        {[0, 1].map((i) => (
          <div
            key={i}
            className="rounded-2xl bg-[var(--card)] border border-[var(--border)] p-4 sm:p-5"
          >
            <div className="flex items-center justify-between">
              <div className="h-3.5 w-20 rounded bg-[var(--muted)]" />
              <div className="h-8 w-8 rounded-xl bg-[var(--muted)]" />
            </div>
            <div className="h-7 w-28 sm:w-36 rounded-lg bg-[var(--muted)] mt-4" />
          </div>
        ))}
      </div>
    </section>
  );
}

export function ChartsSkeleton() {
  return (
    <div className="space-y-5 animate-pulse">
      <div className="rounded-xl bg-[var(--card)] border border-[var(--border)] p-5">
        <div className="h-4 w-36 rounded bg-[var(--muted)] mb-2" />
        <div className="h-3 w-64 rounded bg-[var(--muted)]/70 mb-5" />
        <div className="h-64 w-full rounded-lg bg-[var(--muted)]/60" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-xl bg-[var(--card)] border border-[var(--border)] p-5">
          <div className="h-4 w-52 rounded bg-[var(--muted)] mb-2" />
          <div className="h-3 w-60 rounded bg-[var(--muted)]/70 mb-5" />
          <div className="h-72 w-full rounded-lg bg-[var(--muted)]/60" />
        </div>

        <div className="rounded-xl bg-[var(--card)] border border-[var(--border)] p-5">
          <div className="flex items-center justify-between mb-5">
            <div>
              <div className="h-4 w-40 rounded bg-[var(--muted)] mb-2" />
              <div className="h-3 w-44 rounded bg-[var(--muted)]/70" />
            </div>
            <div className="h-7 w-36 rounded-lg bg-[var(--muted)]" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div className="h-48 w-48 mx-auto rounded-full bg-[var(--muted)]/60" />
            <div className="space-y-3">
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} className="flex items-center justify-between gap-2">
                  <div className="h-3 w-28 rounded bg-[var(--muted)]" />
                  <div className="h-3 w-20 rounded bg-[var(--muted)]" />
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
    <div className="divide-y divide-[var(--border)] animate-pulse">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <div
          key={i}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5 px-2"
        >
          <div className="flex items-start sm:items-center gap-3 flex-1">
            <div className="h-9 w-9 rounded-lg bg-[var(--muted)] shrink-0" />
            <div className="space-y-2 flex-1">
              <div className="flex items-center gap-2">
                <div className="h-3.5 w-40 rounded bg-[var(--muted)]" />
                <div className="h-4 w-20 rounded-md bg-[var(--muted)]/70" />
              </div>
              <div className="h-3 w-52 rounded bg-[var(--muted)]/70" />
              <div className="h-2.5 w-28 rounded bg-[var(--muted)]/60" />
            </div>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3 pl-12 sm:pl-0">
            <div className="h-4 w-24 rounded bg-[var(--muted)]" />
            <div className="flex items-center gap-1.5">
              <div className="h-7 w-7 rounded-lg bg-[var(--muted)]/80" />
              <div className="h-7 w-7 rounded-lg bg-[var(--muted)]/80" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function PageShellSkeleton({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[var(--background)] flex flex-col lg:flex-row">
      <div className="hidden lg:block lg:w-64 lg:fixed lg:inset-y-0 bg-[var(--card)] border-r border-[var(--border)] p-5 animate-pulse">
        <div className="h-9 w-40 rounded-lg bg-[var(--muted)] mb-6" />
        <div className="h-10 w-full rounded-xl bg-[var(--muted)] mb-6" />
        <div className="space-y-2">
          <div className="h-9 w-full rounded-xl bg-[var(--muted)]/70" />
          <div className="h-9 w-full rounded-xl bg-[var(--muted)]/70" />
          <div className="h-9 w-full rounded-xl bg-[var(--muted)]/70" />
        </div>
      </div>

      <div className="flex-1 lg:pl-64 pb-28 lg:pb-10">
        <div className="lg:hidden h-14 bg-[var(--card)] border-b border-[var(--border)] px-4 flex items-center justify-between animate-pulse">
          <div className="h-8 w-36 rounded-lg bg-[var(--muted)]" />
          <div className="h-8 w-20 rounded-lg bg-[var(--muted)]" />
        </div>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
          <div className="h-14 rounded-xl bg-[var(--card)] border border-[var(--border)] animate-pulse" />
          {children}
        </div>
      </div>
    </div>
  );
}
