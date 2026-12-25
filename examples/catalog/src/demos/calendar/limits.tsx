import { Calendar } from "@robomous/ui-core";

/** `min` and `max` bound what can be chosen, and `isDateDisabled` rules out single days, here the weekends. The days stay in the grid, named and reachable by arrow, and cannot be chosen. At the first and last month the arrow button disables itself. */
export default function Limits() {
  return (
    <div className="rounded-lg border p-3">
      <Calendar
        today="2026-12-16"
        weekStartsOn={0}
        defaultMonth="2026-12"
        min="2026-12-07"
        max="2027-01-22"
        isDateDisabled={(day) => {
          const weekday = new Date(`${day}T00:00:00Z`).getUTCDay();
          return weekday === 0 || weekday === 6;
        }}
      />
    </div>
  );
}
