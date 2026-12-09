import { SearchInput } from "@robomous/ui-core";

/** `loading` swaps the magnifier for a spinner and sets `aria-busy` while results are on their way. */
export default function Loading() {
  return (
    <div className="w-full max-w-sm">
      <SearchInput loading defaultValue="Report" aria-label="Search" placeholder="Search…" />
    </div>
  );
}
