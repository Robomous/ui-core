import { Separator } from "@robomous/ui-core";

/** `orientation="vertical"` divides inline items; it stretches to the height of the row it sits in. */
export default function Vertical() {
  return (
    <div className="flex w-fit items-center gap-4">
      <div className="flex flex-col gap-0.5">
        <span className="text-muted-foreground">Label</span>
        <span>Value 1</span>
      </div>
      <Separator orientation="vertical" />
      <div className="flex flex-col gap-0.5">
        <span className="text-muted-foreground">Label</span>
        <span>Value 2</span>
      </div>
      <Separator orientation="vertical" />
      <div className="flex flex-col gap-0.5">
        <span className="text-muted-foreground">Label</span>
        <span>Value 3</span>
      </div>
    </div>
  );
}
