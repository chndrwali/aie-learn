import { Skeleton } from "@/components/ui/skeleton";

export default function ProfileLoading() {
  return (
    <div className="mx-auto w-full max-w-[1200px] px-4 py-8 sm:px-6 lg:px-8">
      <Skeleton className="h-8 w-24" />
      <Skeleton className="mt-2 h-4 w-64 max-w-full" />
      <div className="mt-8 max-w-[720px] space-y-3">
        <Skeleton className="h-16 w-full rounded-xl" />
        <Skeleton className="h-11 w-full max-w-md rounded-lg" />
        <Skeleton className="h-11 w-full max-w-md rounded-lg" />
      </div>
    </div>
  );
}
