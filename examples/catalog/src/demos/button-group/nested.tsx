import { Button, ButtonGroup } from "@robomous/ui-core";
import { ArrowLeftIcon, ArrowRightIcon } from "@robomous/ui-core/icons";

/** A group of groups: the outer group puts a gap between the two, each inner one stays welded. */
export default function Nested() {
  return (
    <ButtonGroup>
      <ButtonGroup>
        <Button variant="outline" size="icon" aria-label="Previous">
          <ArrowLeftIcon />
        </Button>
        <Button variant="outline" size="icon" aria-label="Next">
          <ArrowRightIcon />
        </Button>
      </ButtonGroup>
      <ButtonGroup>
        <Button variant="outline">Reject</Button>
        <Button variant="outline">Accept</Button>
      </ButtonGroup>
    </ButtonGroup>
  );
}
