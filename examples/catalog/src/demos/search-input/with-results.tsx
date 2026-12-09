import { SearchInput } from "@robomous/ui-core";
import { useState } from "react";

const items = ["Apple", "Banana", "Cherry", "Grape", "Lemon"];

/** Controlled with `value` and `onValueChange`, filtering a list as the reader types and announcing the count. */
export default function WithResults() {
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const shown = items.filter((item) => item.toLowerCase().includes(needle));

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <SearchInput
        value={query}
        onValueChange={setQuery}
        aria-label="Search items"
        placeholder="Search items…"
      />
      <p role="status" className="text-muted-foreground tabular-nums">
        {shown.length} of {items.length} items
      </p>
      <ul className="flex flex-col gap-1">
        {shown.map((item) => (
          <li key={item}>{item}</li>
        ))}
        {shown.length === 0 && <li className="text-muted-foreground">No items match.</li>}
      </ul>
    </div>
  );
}
