import {
  PageShellSkeleton,
  SummaryCardsSkeleton,
  ChartsSkeleton,
} from "@/components/Skeletons";

export default function DashboardLoading() {
  return (
    <PageShellSkeleton>
      <SummaryCardsSkeleton />
      <ChartsSkeleton />
    </PageShellSkeleton>
  );
}
