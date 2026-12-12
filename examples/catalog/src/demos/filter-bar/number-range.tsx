import { FilterBar, type FilterBarFilter, type FilterBarValues } from "@robomous/ui-core";
import { BatteryIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

const filters: FilterBarFilter[] = [
  {
    id: "battery",
    label: "Battery",
    type: "number-range",
    quick: true,
    icon: <BatteryIcon />,
    min: 0,
    max: 100,
    step: 5,
    format: { style: "unit", unit: "percent" },
    presets: [
      { label: "Low", max: 20 },
      { label: "Half or more", min: 50 },
      { label: "Full", min: 95 },
    ],
  },
];

/** A number range: quick ranges, then a minimum and a maximum, each optional. */
export default function NumberRange() {
  const [values, setValues] = useState<FilterBarValues>({ battery: { min: 20, max: 80 } });
  return (
    <div className="flex w-full flex-col gap-3">
      <FilterBar
        filters={filters}
        values={values}
        onValuesChange={setValues}
        showSearch={false}
        locale="en-US"
      />
      <pre className="rounded-md bg-muted px-3 py-2 font-mono text-xs text-muted-foreground">
        {JSON.stringify(values)}
      </pre>
    </div>
  );
}
