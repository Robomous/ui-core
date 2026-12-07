import { Avatar, AvatarFallback, Button, Skeleton } from "@robomous/ui-core";
import { useEffect, useState } from "react";

/** The placeholder takes the exact shape of the content, so nothing moves when it lands. */
export default function Overview() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => setLoading(false), 2200);
    return () => clearTimeout(timer);
  }, [loading]);

  return (
    <div className="flex w-full max-w-xs flex-col gap-4">
      <div className="flex items-center gap-3" aria-busy={loading}>
        {loading ? (
          <>
            <Skeleton className="size-10 shrink-0 rounded-full" />
            <div className="flex flex-col gap-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-20" />
            </div>
          </>
        ) : (
          <>
            <Avatar>
              <AvatarFallback>AM</AvatarFallback>
            </Avatar>
            <div className="flex flex-col">
              <span className="font-medium">Alex Morgan</span>
              <span className="text-muted-foreground">Member</span>
            </div>
          </>
        )}
      </div>
      <Button
        variant="outline"
        size="sm"
        className="self-start"
        disabled={loading}
        onClick={() => setLoading(true)}
      >
        Reload
      </Button>
    </div>
  );
}
