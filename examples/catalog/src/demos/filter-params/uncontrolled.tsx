import { FilterParamsBar, type FilterDefinition } from "@robomous/ui-core";

const filters: FilterDefinition[] = [
  {
    id: "status",
    label: "Status",
    options: [
      { value: "active", label: "Active" },
      { value: "paused", label: "Paused" },
      { value: "archived", label: "Archived" },
    ],
  },
  {
    id: "priority",
    label: "Priority",
    options: [
      { value: "high", label: "High" },
      { value: "medium", label: "Medium" },
      { value: "low", label: "Low" },
    ],
  },
];

/** Left to itself: `defaultValues` sets the starting tokens and `addLabel` renames the button. */
export default function Uncontrolled() {
  return (
    <FilterParamsBar
      filters={filters}
      defaultValues={{ status: "active", priority: "high" }}
      addLabel="Filter items"
    />
  );
}
