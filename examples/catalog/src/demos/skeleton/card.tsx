import { Skeleton } from "@robomous/ui-core";

/** A media block above two caption lines; a ratio on the media scales it with its container. */
export default function CardSkeleton() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-4" aria-busy="true">
      <Skeleton className="aspect-video w-full rounded-lg" />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-3 w-1/2" />
      </div>
    </div>
  );
}
