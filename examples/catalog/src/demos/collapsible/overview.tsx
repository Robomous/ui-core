import { Button, Collapsible, CollapsibleContent, CollapsibleTrigger } from "@robomous/ui-core";
import { ChevronDownIcon } from "@robomous/ui-core/icons";

/** One trigger and one region that grows open; a chevron turns with `aria-expanded` on the trigger. */
export default function Overview() {
  return (
    <Collapsible className="flex w-full max-w-sm flex-col">
      <CollapsibleTrigger asChild>
        <Button variant="ghost" size="sm" className="group/toggle w-fit">
          Show details
          <ChevronDownIcon
            data-icon="inline-end"
            className="transition-transform group-aria-expanded/toggle:rotate-180"
          />
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent className="pt-2">
        <p className="rounded-md border p-3">
          The content opens in place and never leaves the page.
        </p>
      </CollapsibleContent>
    </Collapsible>
  );
}
