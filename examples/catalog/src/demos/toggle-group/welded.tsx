import { ToggleGroup, ToggleGroupItem } from "@robomous/ui-core";
import { useState } from "react";

const ranges = ["Day", "Week", "Month", "Year"];

/** `spacing={0}` welds the segments into one control with shared borders; the ends take the group's radius. */
export default function Welded() {
  const [range, setRange] = useState("Week");

  return (
    <div className="flex flex-wrap items-center gap-3">
      <ToggleGroup
        type="single"
        variant="outline"
        size="sm"
        spacing={0}
        value={range}
        onValueChange={(next) => {
          if (next) setRange(next);
        }}
        aria-label="Range"
      >
        {ranges.map((value) => (
          <ToggleGroupItem key={value} value={value}>
            {value}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <span className="text-muted-foreground">Showing: {range}</span>
    </div>
  );
}
