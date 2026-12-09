import { Button, Spinner } from "@robomous/ui-core";
import { useEffect, useState } from "react";

/** A region with nothing to show yet: centre the spinner in the space the content will take, and give it a name. */
export default function Panel() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => setLoading(false), 1800);
    return () => clearTimeout(timer);
  }, [loading]);

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <div className="flex h-32 items-center justify-center rounded-md border border-dashed">
        {loading ? (
          <Spinner aria-label="Loading content" className="size-5 text-muted-foreground" />
        ) : (
          <span className="text-muted-foreground">Content loaded</span>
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
