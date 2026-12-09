import { Button, ButtonGroup } from "@robomous/ui-core";
import { MinusIcon, PlusIcon } from "@robomous/ui-core/icons";

/** The group has no size of its own: every segment takes the `size` you give its Button. */
export default function Sizes() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <ButtonGroup aria-label="Zoom, small">
        <Button variant="outline" size="icon-sm" aria-label="Zoom out, small">
          <MinusIcon />
        </Button>
        <Button variant="outline" size="sm">
          Small
        </Button>
        <Button variant="outline" size="icon-sm" aria-label="Zoom in, small">
          <PlusIcon />
        </Button>
      </ButtonGroup>
      <ButtonGroup aria-label="Zoom, default">
        <Button variant="outline" size="icon" aria-label="Zoom out">
          <MinusIcon />
        </Button>
        <Button variant="outline">Default</Button>
        <Button variant="outline" size="icon" aria-label="Zoom in">
          <PlusIcon />
        </Button>
      </ButtonGroup>
      <ButtonGroup aria-label="Zoom, large">
        <Button variant="outline" size="icon-lg" aria-label="Zoom out, large">
          <MinusIcon />
        </Button>
        <Button variant="outline" size="lg">
          Large
        </Button>
        <Button variant="outline" size="icon-lg" aria-label="Zoom in, large">
          <PlusIcon />
        </Button>
      </ButtonGroup>
    </div>
  );
}
