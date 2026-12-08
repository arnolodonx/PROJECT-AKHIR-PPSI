import { Skeleton } from "@/components/ui/Skeleton";

export default function AdminReportDetailLoading() {
  return (
    <div className="mx-auto max-w-[820px] space-y-6 px-4 py-8 sm:px-6">
      <Skeleton className="h-11 w-44" />
      <Skeleton className="h-64 w-full" />
      <Skeleton className="h-44 w-full" />
    </div>
  );
}
