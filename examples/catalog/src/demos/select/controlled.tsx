import {
  Field,
  FieldLabel,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@robomous/ui-core";
import { useState } from "react";

/** Control it with `value` and `onValueChange`; a `disabled` item stays visible but cannot be chosen. */
export default function Controlled() {
  const [value, setValue] = useState("option-1");

  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <Field>
        <FieldLabel htmlFor="select-controlled">Option</FieldLabel>
        <Select value={value} onValueChange={setValue}>
          <SelectTrigger id="select-controlled" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="option-1">Option 1</SelectItem>
            <SelectItem value="option-2">Option 2</SelectItem>
            <SelectItem value="option-3">Option 3</SelectItem>
            <SelectItem value="option-4" disabled>
              Option 4
            </SelectItem>
          </SelectContent>
        </Select>
      </Field>
      <p className="text-muted-foreground">Selected: {value}</p>
    </div>
  );
}
