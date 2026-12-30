import {
  PageShellSkeleton,
  TransactionsListSkeleton,
} from "@/components/Skeletons";

export default function DemoTransactionsLoading() {
  return (
    <PageShellSkeleton>
      <div className="rounded-xl bg-[var(--card)] border border-[var(--border)] p-5">
        <TransactionsListSkeleton />
      </div>
    </PageShellSkeleton>
  );
}
