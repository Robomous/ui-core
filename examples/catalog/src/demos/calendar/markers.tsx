import { useState } from "react";
import { CalendarIcon, ChevronDownIcon } from "lucide-react";
import {
  Button,
  Calendar,
  Popover,
  PopoverContent,
  PopoverTrigger,
  type CalendarRange,
} from "@robomous/ui-core";

const EVENTS = [
  { date: "2026-11-27", label: "Black Friday" },
  { date: "2026-11-30", label: "Cyber Monday" },
];

const format = (options: Intl.DateTimeFormatOptions) => {
  const formatter = new Intl.DateTimeFormat("en-US", { ...options, timeZone: "UTC" });
  return (day: string) => formatter.format(new Date(`${day}T00:00:00Z`));
};
const short = format({ month: "short", day: "numeric" });
const dated = format({ weekday: "short", month: "short", day: "numeric" });
const days = (from: string, to: string) =>
  Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000) + 1;

/** A range field: the days that carry an event wear a dot and say so to a screen reader, a legend says what the dots are, and a line under it says how long the range runs. */
export default function Markers() {
  const [range, setRange] = useState<CalendarRange>({ from: "2026-11-23", to: "2026-11-30" });
  const { from, to } = range;
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="secondary" size="lg" className="w-72 justify-start text-sm font-normal">
          <CalendarIcon data-icon="inline-start" className="text-muted-foreground" />
          <span className="text-muted-foreground">Runs</span>
          <span className="ms-auto font-medium tabular-nums">
            {from ? `${short(from)} – ${to ? short(to) : "…"}` : "Pick dates"}
          </span>
          <ChevronDownIcon data-icon="inline-end" className="text-muted-foreground" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" aria-label="Runs" className="w-auto gap-3 p-3">
        <Calendar
          mode="range"
          today="2026-11-08"
          min="2026-11-08"
          weekStartsOn={0}
          locale="en-US"
          markers={EVENTS}
          value={range}
          onValueChange={setRange}
        />
        <ul aria-label="Events" className="flex flex-col gap-1.5 px-2 text-muted-foreground">
          {EVENTS.map((event) => (
            <li key={event.date} className="flex items-center gap-2">
              <span aria-hidden className="size-1 rounded-full bg-current" />
              {event.label} · {short(event.date)}
            </li>
          ))}
        </ul>
        <p className="px-2 pb-1 text-muted-foreground tabular-nums">
          {from && to ? (
            <>
              {days(from, to)} days · ends{" "}
              <strong className="font-semibold text-foreground">{dated(to)}</strong>
            </>
          ) : (
            "Pick the last day"
          )}
        </p>
      </PopoverContent>
    </Popover>
  );
}
