import { Separator } from "@robomous/ui-core";

/** A horizontal rule between blocks and vertical rules between inline items. */
export default function Overview() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <div className="flex flex-col gap-0.5">
        <span className="text-sm font-medium">Title</span>
        <span className="text-muted-foreground">A short description.</span>
      </div>
      <Separator />
      <div className="flex items-center gap-4">
        <span>Item 1</span>
        <Separator orientation="vertical" />
        <span>Item 2</span>
        <Separator orientation="vertical" />
        <span>Item 3</span>
      </div>
    </div>
  );
}
