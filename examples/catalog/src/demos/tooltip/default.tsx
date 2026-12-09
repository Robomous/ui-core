import {
  Button,
  ButtonGroup,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@robomous/ui-core";
import { PencilIcon, PlusIcon, Trash2Icon } from "@robomous/ui-core/icons";

const actions = [
  { label: "Add", icon: PlusIcon },
  { label: "Edit", icon: PencilIcon },
  { label: "Delete", icon: Trash2Icon },
];

/** One provider above the group; each control keeps its own `aria-label` and the tooltip repeats it. */
export default function Default() {
  return (
    <TooltipProvider>
      <ButtonGroup aria-label="Actions">
        {actions.map(({ label, icon: Icon }) => (
          <Tooltip key={label}>
            <TooltipTrigger asChild>
              <Button variant="outline" size="icon" aria-label={label}>
                <Icon />
              </Button>
            </TooltipTrigger>
            <TooltipContent>{label}</TooltipContent>
          </Tooltip>
        ))}
      </ButtonGroup>
    </TooltipProvider>
  );
}
