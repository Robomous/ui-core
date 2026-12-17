import { Calendar } from "@robomous/ui-core";

/** A first and a last day. The first click starts the range, the second ends it, and the days between are drawn as a band; a second day before the first swaps the two. */
export default function Range() {
  return (
    <div className="rounded-lg border p-3">
      <Calendar
        mode="range"
        today="2026-12-16"
        defaultValue={{ from: "2026-12-09", to: "2026-12-16" }}
        weekStartsOn={0}
      />
    </div>
  );
}
