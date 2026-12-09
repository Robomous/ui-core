import {
  Button,
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@robomous/ui-core";
import { InfoIcon } from "@robomous/ui-core/icons";

/** PopoverAnchor positions the content against a different element than the one that opens it. */
export default function Anchor() {
  return (
    <Popover>
      <div className="flex items-center gap-2">
        <PopoverAnchor asChild>
          <span className="font-medium">Anchor</span>
        </PopoverAnchor>
        <PopoverTrigger asChild>
          <Button variant="ghost" size="icon-sm" aria-label="More information">
            <InfoIcon />
          </Button>
        </PopoverTrigger>
      </div>
      <PopoverContent align="start">
        <PopoverHeader>
          <PopoverTitle>Anchored</PopoverTitle>
          <PopoverDescription>Positioned against the label, not the button.</PopoverDescription>
        </PopoverHeader>
      </PopoverContent>
    </Popover>
  );
}
