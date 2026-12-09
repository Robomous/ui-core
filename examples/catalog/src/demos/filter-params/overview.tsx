import { FilterParamsBar, type FilterDefinition, type FilterValues } from "@robomous/ui-core";
import { useState } from "react";

const ITEMS = [
  { status: "active", priority: "high" },
  { status: "active", priority: "medium" },
  { status: "paused", priority: "medium" },
  { status: "archived", priority: "low" },
  { status: "draft", priority: "medium" },
  { status: "draft", priority: "low" },
];

const filters: FilterDefinition[] = [
  {
    id: "status",
    label: "Status",
    options: [
      { value: "active", label: "Active" },
      { value: "paused", label: "Paused" },
      { value: "archived", label: "Archived" },
      { value: "draft", label: "Draft" },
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

/** The bar owns the constraints, the page owns the data: read `values` to filter it. */
export default function Overview() {
  const [values, setValues] = useState<FilterValues>({ priority: "medium" });
  const shown = ITEMS.filter(
    (item) =>
      (!values.status || item.status === values.status) &&
      (!values.priority || item.priority === values.priority),
  );

  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <FilterParamsBar filters={filters} values={values} onValuesChange={setValues} />
      <p className="text-muted-foreground tabular-nums">
        {shown.length} of {ITEMS.length} items
      </p>
    </div>
  );
}
