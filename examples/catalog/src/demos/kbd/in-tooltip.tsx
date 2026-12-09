import {
  Button,
  Kbd,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@robomous/ui-core";
import { SearchIcon } from "@robomous/ui-core/icons";

/** Inside a `TooltipContent`, `Kbd` recolours itself to sit on the tooltip's fill. */
export default function InTooltip() {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="outline" size="icon" aria-label="Search">
            <SearchIcon />
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          Search <Kbd>/</Kbd>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
