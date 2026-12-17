import { useState } from "react";
import { CalendarIcon } from "lucide-react";
import { Button, Calendar, Popover, PopoverContent, PopoverTrigger } from "@robomous/ui-core";

const format = new Intl.DateTimeFormat("en-US", {
  dateStyle: "long",
  timeZone: "UTC",
});

/** A date field built from parts: a button that opens a Popover around a Calendar, closing on a choice. Escape returns focus to the button. */
export default function DatePicker() {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState<string>();

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" className="w-48 justify-start font-normal">
          <CalendarIcon data-icon="inline-start" />
          {value ? format.format(new Date(`${value}T00:00:00Z`)) : "Pick a date"}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-3">
        <Calendar
          today="2026-12-16"
          weekStartsOn={0}
          value={value}
          onValueChange={(next) => {
            setValue(next);
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
