import { FilterParamsBar, type FilterDefinition, type FilterValues } from "@robomous/ui-core";
import { useState } from "react";

const filters: FilterDefinition[] = [
  {
    id: "status",
    label: "Status",
    options: [
      { value: "active", label: "Active" },
      { value: "paused", label: "Paused" },
      { value: "archived", label: "Archived" },
    ],
    suggestion: "archived",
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

/** A `suggestion` draws a dashed token for a useful starting value; it applies only when pressed. */
export default function Suggestions() {
  const [values, setValues] = useState<FilterValues>({ priority: "medium" });

  return <FilterParamsBar filters={filters} values={values} onValuesChange={setValues} />;
}
