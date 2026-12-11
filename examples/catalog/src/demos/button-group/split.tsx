import { Button, ButtonGroup, ButtonGroupSeparator, Input } from "@robomous/ui-core";
import { ChevronDownIcon, SearchIcon } from "@robomous/ui-core/icons";

/**
 * A separator marks the seam between two segments; it takes its orientation from the group. Beside
 * an input it is the seam, and the input gives up its own edge there.
 */
export default function Split() {
  return (
    <div className="flex flex-col gap-4">
      <ButtonGroup>
        <Button variant="secondary">Save</Button>
        <ButtonGroupSeparator />
        <Button variant="secondary" size="icon" aria-label="More save options">
          <ChevronDownIcon />
        </Button>
      </ButtonGroup>
      <ButtonGroup>
        <Button variant="secondary" size="icon" aria-label="Search">
          <SearchIcon />
        </Button>
        <ButtonGroupSeparator />
        <Input aria-label="Query" placeholder="Search components" />
      </ButtonGroup>
    </div>
  );
}
