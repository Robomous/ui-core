import { Kbd, Label, SearchInput } from "@robomous/ui-core";

/** Type something: a clear button appears at the end, and Escape empties the field and keeps focus in it. */
export default function Default() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Label htmlFor="si-search">Search</Label>
      <SearchInput id="si-search" defaultValue="Report" placeholder="Search…" />
      <p className="flex items-center gap-1.5 text-muted-foreground">
        Press <Kbd>Esc</Kbd> to clear the search.
      </p>
    </div>
  );
}
