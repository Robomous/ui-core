import { FilterParamsBar, useFilterParams, type FilterDefinition } from "@robomous/ui-core";

const ITEMS = [
  { status: "active", priority: "high" },
  { status: "active", priority: "medium" },
  { status: "paused", priority: "medium" },
  { status: "paused", priority: "low" },
  { status: "archived", priority: "low" },
];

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

/** `useFilterParams` keeps the bar in the URL: refresh or share the page and the filters stay. */
export default function Url() {
  const [values, setValues] = useFilterParams(["status", "priority"]);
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
