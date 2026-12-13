import { FilterBar, type FilterBarFilter, type FilterBarValues } from "@robomous/ui-core";
import { useState } from "react";

const filters: FilterBarFilter[] = [
  {
    id: "priority",
    label: "Priority",
    type: "options",
    quick: true,
    options: [
      { value: "high", label: "High" },
      { value: "medium", label: "Medium" },
      { value: "low", label: "Low" },
    ],
  },
  {
    id: "assignee",
    label: "Assignee",
    type: "options",
    options: [
      { value: "me", label: "Me" },
      { value: "team", label: "My team" },
    ],
  },
];

/** Uncontrolled: the bar keeps its own values, seeded with `defaultValues`; the page listens. */
export default function Uncontrolled() {
  const [last, setLast] = useState<FilterBarValues>({ priority: ["high"] });
  return (
    <div className="flex w-full flex-col gap-3">
      <FilterBar
        filters={filters}
        defaultValues={{ priority: ["high"] }}
        onValuesChange={setLast}
        showSearch={false}
      />
      <code className="font-mono text-xs text-muted-foreground">{JSON.stringify(last)}</code>
    </div>
  );
}
