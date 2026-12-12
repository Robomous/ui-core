import { FilterBar, useFilterBarParams, type FilterBarFilter } from "@robomous/ui-core";

const ROBOTS = [
  { name: "AMR-01", state: "running", battery: 82 },
  { name: "AMR-02", state: "charging", battery: 14 },
  { name: "AMR-03", state: "running", battery: 57 },
  { name: "AMR-04", state: "error", battery: 33 },
  { name: "AMR-05", state: "running", battery: 96 },
];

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
    id: "battery",
    label: "Battery",
    type: "number-range",
    quick: true,
    min: 0,
    max: 100,
    step: 5,
    presets: [{ label: "Under 20%", max: 20 }],
  },
];

/**
 * `useFilterBarParams` keeps the bar in the URL: `?state=running&state=error&battery=..20&q=amr`.
 * Refresh or share the page and the filters stay.
 */
export default function Url() {
  const params = useFilterBarParams(filters, { queryParam: "q" });
  const { values, query = "" } = params;
  const states = values.state as string[] | undefined;
  const battery = values.battery as { min?: number; max?: number } | undefined;
  const rows = ROBOTS.filter(
    (robot) =>
      (!states || states.includes(robot.state)) &&
      (battery?.min == null || robot.battery >= battery.min) &&
      (battery?.max == null || robot.battery <= battery.max) &&
      robot.name.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <div className="flex w-full flex-col gap-3">
      <FilterBar
        filters={filters}
        {...params}
        searchPlaceholder="Search robots"
        resultCount={rows.length}
        totalCount={ROBOTS.length}
      />
      <ul className="flex flex-col gap-1 text-xs">
        {rows.map((robot) => (
          <li key={robot.name} className="flex justify-between tabular-nums">
            <span className="font-medium">{robot.name}</span>
            <span className="text-muted-foreground">
              {robot.state}, {robot.battery}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
