import { Button, Collapsible, CollapsibleContent, CollapsibleTrigger } from "@robomous/ui-core";
import { ChevronsUpDownIcon } from "@robomous/ui-core/icons";

/** `disabled` on the root keeps the region shut and the trigger inert; say why nearby. */
export default function Disabled() {
  return (
    <Collapsible disabled className="flex w-full max-w-sm flex-col">
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-medium">Report</span>
          <span className="text-muted-foreground">Available once the export finishes.</span>
        </div>
        <CollapsibleTrigger asChild>
          <Button variant="ghost" size="icon-sm" aria-label="Toggle report">
            <ChevronsUpDownIcon />
          </Button>
        </CollapsibleTrigger>
      </div>
      <CollapsibleContent className="pt-2">The report content.</CollapsibleContent>
    </Collapsible>
  );
}
