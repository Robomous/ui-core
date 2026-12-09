import { Button, ButtonGroup } from "@robomous/ui-core";
import { CopyIcon, PencilIcon, TrashIcon } from "@robomous/ui-core/icons";

/** `orientation="vertical"` stacks the segments and rounds the top and bottom instead of the ends. */
export default function Vertical() {
  return (
    <ButtonGroup orientation="vertical" className="w-48" aria-label="Actions">
      <Button variant="outline" className="justify-start">
        <PencilIcon data-icon="inline-start" />
        Edit
      </Button>
      <Button variant="outline" className="justify-start">
        <CopyIcon data-icon="inline-start" />
        Duplicate
      </Button>
      <Button variant="outline" className="justify-start">
        <TrashIcon data-icon="inline-start" />
        Delete
      </Button>
    </ButtonGroup>
  );
}
