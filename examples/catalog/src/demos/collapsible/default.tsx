import { Button, Collapsible, CollapsibleContent, CollapsibleTrigger } from "@robomous/ui-core";
import { ChevronsUpDownIcon } from "@robomous/ui-core/icons";

/** The trigger can sit anywhere inside the root, here beside a heading row. The region grows and shrinks, so the page below it moves smoothly. */
export default function Default() {
  return (
    <Collapsible className="flex w-full max-w-sm flex-col">
      <div className="mb-2 flex items-center justify-between gap-4">
        <span className="text-sm font-medium">3 items</span>
        <CollapsibleTrigger asChild>
          <Button variant="ghost" size="icon-sm" aria-label="Toggle items">
            <ChevronsUpDownIcon />
          </Button>
        </CollapsibleTrigger>
      </div>
      <div className="rounded-md border px-3 py-2">Item 1</div>
      <CollapsibleContent className="flex flex-col gap-2 pt-2">
        <div className="rounded-md border px-3 py-2">Item 2</div>
        <div className="rounded-md border px-3 py-2">Item 3</div>
      </CollapsibleContent>
    </Collapsible>
  );
}
