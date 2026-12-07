import {
  Button,
  Checkbox,
  Field,
  FieldGroup,
  FieldLabel,
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@robomous/ui-core";
import { useState } from "react";

const options = ["Option 1", "Option 2", "Option 3"];

/** A multi-select that stays open while the reader ticks several options, and shows the count on its trigger. */
export default function Labels() {
  const [selected, setSelected] = useState(["Option 1"]);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline">
          <span className="tabular-nums">Options · {selected.length}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent>
        <PopoverHeader>
          <PopoverTitle>Options</PopoverTitle>
          <PopoverDescription>The popover stays open while you choose.</PopoverDescription>
        </PopoverHeader>
        <FieldGroup className="gap-2">
          {options.map((option) => (
            <Field key={option} orientation="horizontal">
              <Checkbox
                id={`popover-labels-${option}`}
                checked={selected.includes(option)}
                onCheckedChange={(checked) =>
                  setSelected((current) =>
                    checked ? [...current, option] : current.filter((item) => item !== option),
                  )
                }
              />
              <FieldLabel htmlFor={`popover-labels-${option}`} className="font-normal">
                {option}
              </FieldLabel>
            </Field>
          ))}
        </FieldGroup>
      </PopoverContent>
    </Popover>
  );
}
