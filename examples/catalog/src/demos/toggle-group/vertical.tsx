import { ToggleGroup, ToggleGroupItem } from "@robomous/ui-core";
import { HandIcon, MousePointer2Icon, RulerIcon } from "@robomous/ui-core/icons";

/** `orientation="vertical"` stacks the segments into a slim rail, stretched to one width. */
export default function Vertical() {
  return (
    <ToggleGroup
      type="single"
      orientation="vertical"
      defaultValue="select"
      aria-label="Tools"
      className="w-9"
    >
      <ToggleGroupItem value="select" aria-label="Select">
        <MousePointer2Icon />
      </ToggleGroupItem>
      <ToggleGroupItem value="pan" aria-label="Pan">
        <HandIcon />
      </ToggleGroupItem>
      <ToggleGroupItem value="measure" aria-label="Measure">
        <RulerIcon />
      </ToggleGroupItem>
    </ToggleGroup>
  );
}
