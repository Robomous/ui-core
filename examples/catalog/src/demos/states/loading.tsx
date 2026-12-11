import { AsciiLoader, Button, Skeleton, Spinner } from "@robomous/ui-core";

/** Three waits, three treatments: content not here yet is a Skeleton, background work is an AsciiLoader, and an action in flight is a disabled button that says what it is doing. */
export default function Loading() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4" aria-busy="true">
      <Skeleton className="h-4 w-40" />
      <AsciiLoader className="text-muted-foreground">Syncing changes</AsciiLoader>
      <Button disabled className="self-start">
        <Spinner data-icon="inline-start" />
        Saving…
      </Button>
    </div>
  );
}
