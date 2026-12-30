import {
  PageShellSkeleton,
  TransactionsListSkeleton,
} from "@/components/Skeletons";

export default function TransactionsLoading() {
  return (
    <PageShellSkeleton>
      <div className="rounded-xl bg-white dark:bg-[#191b18] border border-[#e6e2d8] dark:border-zinc-800 p-5">
        <TransactionsListSkeleton />
      </div>
    </PageShellSkeleton>
  );
}
