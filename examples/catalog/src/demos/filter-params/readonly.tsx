import { FilterParamsBar, type FilterDefinition, type FilterValues } from "@robomous/ui-core";
import { useState } from "react";

const filters: FilterDefinition[] = [
  {
    id: "workspace",
    label: "Workspace",
    options: [{ value: "main", label: "Main" }],
    readonly: true,
    note: "This page lists the items of the workspace you are in. Switch workspaces from the sidebar.",
  },
  {
    id: "status",
    label: "Status",
    options: [
      { value: "active", label: "Active" },
      { value: "paused", label: "Paused" },
      { value: "archived", label: "Archived" },
    ],
  },
];

/** A `readonly` filter shows the page's context without letting it be removed; `note` explains it. */
export default function Readonly() {
  const [values, setValues] = useState<FilterValues>({ workspace: "main" });

  return <FilterParamsBar filters={filters} values={values} onValuesChange={setValues} />;
}
