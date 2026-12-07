import { Button } from "@robomous/ui-core";

/** Four text heights on one baseline. */
export default function Sizes() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="outline" size="xs">
        Extra small
      </Button>
      <Button variant="outline" size="sm">
        Small
      </Button>
      <Button variant="outline">Default</Button>
      <Button variant="outline" size="lg">
        Large
      </Button>
    </div>
  );
}
