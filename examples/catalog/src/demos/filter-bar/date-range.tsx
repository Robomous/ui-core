import {
  FilterBar,
  resolveFilterBarDateRange,
  type FilterBarDateRange,
  type FilterBarDateRangeFilter,
  type FilterBarValues,
} from "@robomous/ui-core";
import { CalendarIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

/** The demo's "today", fixed so the page reads the same on every load. */
const TODAY = "2026-12-11";

function daysBefore(days: number) {
  const date = new Date(`${TODAY}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() - days);
  return date.toISOString().slice(0, 10);
}

const created: FilterBarDateRangeFilter = {
  id: "created",
  label: "Created",
  type: "date-range",
  quick: true,
  icon: <CalendarIcon />,
  max: TODAY,
  presets: [
    { value: "today", label: "Today", range: () => ({ from: TODAY, to: TODAY }) },
    { value: "7d", label: "Last 7 days", range: () => ({ from: daysBefore(6), to: TODAY }) },
    { value: "month", label: "This month", range: () => ({ from: "2026-12-01", to: TODAY }) },
  ],
};

/**
 * A date range: presets, then a custom range of two native date fields. `values` keeps the
 * preset's name; `resolveFilterBarDateRange` turns it into days where the rows are filtered.
 */
export default function DateRange() {
  const [values, setValues] = useState<FilterBarValues>({ created: { preset: "7d" } });
  const days = resolveFilterBarDateRange(created, values.created as FilterBarDateRange);
  return (
    <div className="flex w-full flex-col gap-3">
      <FilterBar
        filters={[created]}
        values={values}
        onValuesChange={setValues}
        showSearch={false}
        locale="en-US"
      />
      <pre className="rounded-md bg-muted px-3 py-2 font-mono text-xs text-muted-foreground">
        {JSON.stringify(values)}
        {"\n"}
        {days.from || days.to ? `${days.from ?? "…"} to ${days.to ?? "…"}` : "any date"}
      </pre>
    </div>
  );
}
