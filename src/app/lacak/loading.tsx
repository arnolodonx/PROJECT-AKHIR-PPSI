import { Skeleton } from "@/components/ui/Skeleton";

export default function LacakLoading() {
  return (
    <div className="mx-auto max-w-[760px] space-y-6 px-4 py-12 sm:px-6">
      <Skeleton className="h-8 w-56" />
      <Skeleton className="h-28 w-full" />
      <Skeleton className="h-48 w-full" />
    </div>
  );
}
