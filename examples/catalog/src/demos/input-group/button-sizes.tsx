import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@robomous/ui-core";
import { PlusIcon } from "@robomous/ui-core/icons";

/** Four sizes, `xs` by default: it fits inside the group's own height without enlarging it. */
export default function ButtonSizes() {
  return (
    <div className="grid w-full max-w-md grid-cols-[4.5rem_1fr] items-center gap-x-4 gap-y-3">
      <span className="font-mono text-muted-foreground">xs</span>
      <InputGroup>
        <InputGroupInput placeholder="Name" aria-label="Name, xs" />
        <InputGroupAddon align="inline-end">
          <InputGroupButton size="xs">Add</InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <span className="font-mono text-muted-foreground">sm</span>
      <InputGroup>
        <InputGroupInput placeholder="Name" aria-label="Name, sm" />
        <InputGroupAddon align="inline-end">
          <InputGroupButton size="sm">Add</InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <span className="font-mono text-muted-foreground">icon-xs</span>
      <InputGroup>
        <InputGroupInput placeholder="Name" aria-label="Name, icon-xs" />
        <InputGroupAddon align="inline-end">
          <InputGroupButton size="icon-xs" aria-label="Add, icon-xs">
            <PlusIcon />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <span className="font-mono text-muted-foreground">icon-sm</span>
      <InputGroup>
        <InputGroupInput placeholder="Name" aria-label="Name, icon-sm" />
        <InputGroupAddon align="inline-end">
          <InputGroupButton size="icon-sm" aria-label="Add, icon-sm">
            <PlusIcon />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}
