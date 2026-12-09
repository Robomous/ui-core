import { Button, Collapsible, CollapsibleContent, CollapsibleTrigger } from "@robomous/ui-core";
import { ChevronDownIcon } from "@robomous/ui-core/icons";

/** One trigger and one region; a chevron turns with `aria-expanded` on the trigger. */
export default function Overview() {
  return (
    <Collapsible className="flex w-full max-w-sm flex-col gap-2">
      <CollapsibleTrigger asChild>
        <Button variant="ghost" size="sm" className="group/toggle w-fit">
          Show details
          <ChevronDownIcon
            data-icon="inline-end"
            className="transition-transform group-aria-expanded/toggle:rotate-180"
          />
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <p className="rounded-md border p-3">The content stays out of the page until it opens.</p>
      </CollapsibleContent>
    </Collapsible>
  );
}
