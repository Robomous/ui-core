import {
  Field,
  FieldDescription,
  FieldLabel,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  ToggleGroup,
  ToggleGroupItem,
} from "@robomous/ui-core";
import { useState } from "react";

type Side = "bottom" | "top" | "right" | "left";

const SIDES: Side[] = ["bottom", "top", "right", "left"];
const ROBOTS = ["AMR-07", "AMR-12", "AMR-17", "AMR-21", "AGV-03", "AGV-05"];

/** `side` on `SelectContent` picks where the list opens; it flips when there is no room. */
export default function Side() {
  const [side, setSide] = useState<Side>("bottom");

  return (
    <div className="flex w-full max-w-xs flex-col gap-4">
      <ToggleGroup
        type="single"
        variant="outline"
        size="sm"
        spacing={0}
        value={side}
        onValueChange={(value) => value && setSide(value as Side)}
        aria-label="Side"
      >
        {SIDES.map((value) => (
          <ToggleGroupItem key={value} value={value}>
            {value}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <Field>
        <FieldLabel htmlFor="select-side">Assign to robot</FieldLabel>
        <Select>
          <SelectTrigger id="select-side" className="w-full" aria-describedby="select-side-hint">
            <SelectValue placeholder="Choose a robot" />
          </SelectTrigger>
          <SelectContent side={side}>
            {ROBOTS.map((robot) => (
              <SelectItem key={robot} value={robot}>
                {robot}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <FieldDescription id="select-side-hint">Opens on the side chosen above.</FieldDescription>
      </Field>
    </div>
  );
}
