import { FilterParamsBar, type FilterDefinition, type FilterValues } from "@robomous/ui-core";
import { useState } from "react";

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
    ],
  },
  {
    id: "battery",
    label: "Battery",
    multiple: true,
    options: [
      { value: "low", label: "Below 20 %", short: "<20 %" },
      { value: "mid", label: "20–60 %" },
      { value: "high", label: "Above 60 %", short: ">60 %" },
    ],
  },
];

/** A narrow row: what does not fit waits behind "+n", which edits or removes each in place. */
export default function Overflow() {
  const [values, setValues] = useState<FilterValues>({
    status: ["running", "paused"],
    env: "prod",
    type: ["amr", "arm"],
    zone: ["a", "b", "c"],
    battery: ["low"],
  });

  return (
    <div className="w-full max-w-[26rem] min-w-0 rounded-lg border border-dashed p-3">
      <FilterParamsBar filters={filters} values={values} onValuesChange={setValues} />
    </div>
  );
}
