import { SearchInput } from "@robomous/ui-core";

/** Disabled, the field dims, drops the clear button and leaves the shortcut unbound. */
export default function Disabled() {
  return (
    <div className="w-full max-w-sm">
      <SearchInput disabled shortcut aria-label="Search" placeholder="Search…" />
    </div>
  );
}
