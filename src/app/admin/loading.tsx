import { Skeleton } from "@/components/ui/Skeleton";

export default function AdminLoading() {
  return (
    <div className="mx-auto max-w-[1280px] space-y-6 px-4 py-8 sm:px-6">
      <Skeleton className="h-9 w-64" />
      <Skeleton className="h-28 w-full" />
      <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr]">
        <Skeleton className="h-96 w-full" />
        <Skeleton className="hidden h-96 w-full lg:block" />
      </div>
    </div>
  );
}
