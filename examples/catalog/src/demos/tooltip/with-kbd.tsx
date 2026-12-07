import {
  Button,
  ButtonGroup,
  Kbd,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@robomous/ui-core";
import { RedoIcon, SaveIcon, UndoIcon } from "@robomous/ui-core/icons";

const actions = [
  { label: "Save", keys: "⌘S", icon: SaveIcon },
  { label: "Undo", keys: "⌘Z", icon: UndoIcon },
  { label: "Redo", keys: "⇧⌘Z", icon: RedoIcon },
];

/** A Kbd inside TooltipContent restyles itself onto the dark surface: no prop to set. */
export default function WithKbd() {
  return (
    <TooltipProvider>
      <ButtonGroup aria-label="Shortcuts">
        {actions.map(({ label, keys, icon: Icon }) => (
          <Tooltip key={label}>
            <TooltipTrigger asChild>
              <Button variant="outline" size="icon" aria-label={label}>
                <Icon />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {label}
              <Kbd>{keys}</Kbd>
            </TooltipContent>
          </Tooltip>
        ))}
      </ButtonGroup>
    </TooltipProvider>
  );
}
