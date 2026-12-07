import { SearchInput } from "@robomous/ui-core";

/** A search field with the magnifier ahead and a placeholder that says what is searched. */
export default function Overview() {
  return (
    <div className="w-full max-w-sm">
      <SearchInput aria-label="Search" placeholder="Search…" />
    </div>
  );
}
