import {
  PageShellSkeleton,
  SummaryCardsSkeleton,
  ChartsSkeleton,
} from "@/components/Skeletons";

export default function DemoDashboardLoading() {
  return (
    <PageShellSkeleton>
      <SummaryCardsSkeleton />
      <ChartsSkeleton />
    </PageShellSkeleton>
  );
}
