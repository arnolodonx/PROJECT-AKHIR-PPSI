import { Skeleton } from "@/components/ui/Skeleton";

export default function LaporLoading() {
  return (
    <div className="mx-auto max-w-[640px] space-y-6 px-4 py-12 sm:px-6">
      <Skeleton className="h-8 w-64" />
      <Skeleton className="h-64 w-full" />
      <Skeleton className="h-64 w-full" />
    </div>
  );
}
