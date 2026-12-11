import {
  FilterParamsBar,
  filterValueList,
  type FilterDefinition,
  type FilterValues,
} from "@robomous/ui-core";
import { useState } from "react";

const ROBOTS = [
  { status: "running", env: "prod", type: "amr", zone: "b" },
  { status: "running", env: "prod", type: "arm", zone: "b" },
  { status: "paused", env: "prod", type: "amr", zone: "a" },
  { status: "failed", env: "prod", type: "arm", zone: "c" },
  { status: "running", env: "prod", type: "sorter", zone: "c" },
  { status: "paused", env: "prod", type: "sorter", zone: "d" },
  { status: "running", env: "prod", type: "forklift", zone: "a" },
  { status: "running", env: "staging", type: "amr", zone: "b" },
  { status: "paused", env: "staging", type: "sorter", zone: "c" },
  { status: "failed", env: "staging", type: "forklift", zone: "a" },
];

const filters: FilterDefinition[] = [
  {
    id: "status",
    label: "Status",
    multiple: true,
    options: [
      { value: "running", label: "Running" },
      { value: "paused", label: "Paused" },
      { value: "failed", label: "Failed" },
    ],
  },
  {
    id: "env",
    label: "Environment",
    options: [
      { value: "prod", label: "prod" },
      { value: "staging", label: "staging" },
    ],
  },
  {
    id: "type",
    label: "Robot type",
    multiple: true,
    options: [
      { value: "amr", label: "AMR" },
      { value: "arm", label: "Picking arm", short: "Arm" },
      { value: "sorter", label: "Sorter" },
      { value: "forklift", label: "Autonomous forklift", short: "Forklift" },
    ],
  },
  {
    id: "zone",
    label: "Zone",
    multiple: true,
    options: [
      { value: "a", label: "A · Inbound", short: "A" },
      { value: "b", label: "B · Picking", short: "B" },
      { value: "c", label: "C · Packing", short: "C" },
      { value: "d", label: "D · Dispatch", short: "D" },
    ],
  },
];

type Robot = (typeof ROBOTS)[number];

/** The bar owns the constraints, the page owns the data: read `values` to filter it. */
export default function Overview() {
  const [values, setValues] = useState<FilterValues>({
    status: ["running", "paused"],
    env: "prod",
  });
  const shown = ROBOTS.filter((robot) =>
    filters.every((filter) => {
      const picked = filterValueList(values[filter.id]);
      return !picked.length || picked.includes(robot[filter.id as keyof Robot]);
    }),
  );
  const summary = `${shown.length} of ${ROBOTS.length} robots`;

  return (
    <div className="flex w-full max-w-lg min-w-0 flex-col gap-3">
      <FilterParamsBar
        filters={filters}
        values={values}
        onValuesChange={setValues}
        resultSummary={summary}
      />
      <p className="text-muted-foreground tabular-nums">{summary}</p>
    </div>
  );
}
