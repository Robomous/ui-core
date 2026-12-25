import { useState } from "react";
import { Calendar, type CalendarRange } from "@robomous/ui-core";

/** `value` and `month` are the page's own. A range is `{ from, to }` of ISO dates, the shape `FilterBar` keeps; `to` is missing until the second click. */
export default function Controlled() {
  const [range, setRange] = useState<CalendarRange>({ from: "2026-12-09" });
  const [month, setMonth] = useState("2026-12");

  return (
    <div className="flex flex-col items-start gap-3">
      <div className="rounded-lg border p-3">
        <Calendar
          mode="range"
          today="2026-12-16"
          weekStartsOn={0}
          value={range}
          onValueChange={setRange}
          month={month}
          onMonthChange={setMonth}
        />
      </div>
      <p className="text-xs text-muted-foreground tabular-nums">
        {range.from ?? "…"} to {range.to ?? "…"} · showing {month}
      </p>
    </div>
  );
}
