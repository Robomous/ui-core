import { Button, ButtonGroup, ButtonGroupSeparator } from "@robomous/ui-core";
import { ChevronDownIcon } from "@robomous/ui-core/icons";

/** A separator marks the seam between two filled segments; it takes its orientation from the group. */
export default function Split() {
  return (
    <ButtonGroup>
      <Button variant="secondary">Save</Button>
      <ButtonGroupSeparator />
      <Button variant="secondary" size="icon" aria-label="More save options">
        <ChevronDownIcon />
      </Button>
    </ButtonGroup>
  );
}
