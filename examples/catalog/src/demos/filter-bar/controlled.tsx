import { Button, FilterBar, type FilterBarFilter, type FilterBarValues } from "@robomous/ui-core";
import { useState } from "react";

const filters: FilterBarFilter[] = [
  {
    id: "state",
    label: "State",
    type: "options",
    quick: true,
    options: [
      { value: "running", label: "Running" },
      { value: "charging", label: "Charging" },
      { value: "error", label: "Error" },
    ],
  },
  {
    id: "zone",
    label: "Zone",
    type: "options",
    options: [
      { value: "inbound", label: "Inbound" },
      { value: "storage", label: "Storage" },
      { value: "outbound", label: "Outbound" },
    ],
  },
];

/** Controlled: the page owns the values and the search text, and can set them from elsewhere. */
export default function Controlled() {
  const [values, setValues] = useState<FilterBarValues>({});
  const [query, setQuery] = useState("");
  return (
    <div className="flex w-full flex-col gap-3">
      <FilterBar
        filters={filters}
        values={values}
        onValuesChange={setValues}
        query={query}
        onQueryChange={setQuery}
        searchPlaceholder="Search robots"
      />
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline" size="sm" onClick={() => setValues({ state: ["error"] })}>
          Show robots in error
        </Button>
        <code className="font-mono text-xs text-muted-foreground">
          {JSON.stringify({ values, query })}
        </code>
      </div>
    </div>
  );
}
