import { SearchInput } from "@robomous/ui-core";

/** Read-only keeps the text focusable and selectable, with no clear button and no Escape to clear. */
export default function ReadOnly() {
  return (
    <div className="w-full max-w-sm">
      <SearchInput readOnly defaultValue="Report" aria-label="Search" />
    </div>
  );
}
