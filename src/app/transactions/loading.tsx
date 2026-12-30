import {
  PageShellSkeleton,
  TransactionsListSkeleton,
} from "@/components/Skeletons";

export default function TransactionsLoading() {
  return (
    <PageShellSkeleton>
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
        <TransactionsListSkeleton />
      </div>
    </PageShellSkeleton>
  );
}
