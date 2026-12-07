import { Skeleton } from "@robomous/ui-core";

/** Row placeholders: an avatar beside two lines, repeated for a list that is still loading. */
export default function Text() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-4" aria-busy="true">
      {[0, 1, 2].map((row) => (
        <div key={row} className="flex items-center gap-3">
          <Skeleton className="size-10 shrink-0 rounded-full" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-2/5" />
            <Skeleton className="h-3 w-3/5" />
          </div>
        </div>
      ))}
    </div>
  );
}
