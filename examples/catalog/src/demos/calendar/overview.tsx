import { Calendar } from "@robomous/ui-core";

/** One day out of a month. Click it, or move with the arrow keys and press Enter; Page Up and Page Down change the month. */
export default function Overview() {
  return (
    <div className="rounded-lg border p-3">
      <Calendar today="2026-12-16" defaultValue="2026-12-18" weekStartsOn={0} />
    </div>
  );
}
