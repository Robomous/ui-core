import { Spinner } from "@robomous/ui-core";

/** Beside a line of text: the words say what is loading, the spinner says it is still going. */
export default function Default() {
  return (
    <div className="flex flex-col gap-3 text-muted-foreground">
      <p className="flex items-center gap-2">
        <Spinner />
        Syncing changes
      </p>
      <p className="flex items-center gap-2">
        <Spinner aria-label="Loading comments" />
        Loading comments
      </p>
    </div>
  );
}
