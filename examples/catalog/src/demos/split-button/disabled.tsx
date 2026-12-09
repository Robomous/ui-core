import { DropdownMenuGroup, DropdownMenuItem, SplitButton } from "@robomous/ui-core";

/** `disabled` turns off both halves at once, so the menu can't be opened around a blocked primary action. */
export default function Disabled() {
  return (
    <SplitButton label="Save" menuLabel="More save options" disabled>
      <DropdownMenuGroup>
        <DropdownMenuItem>Save</DropdownMenuItem>
        <DropdownMenuItem>Save as draft</DropdownMenuItem>
      </DropdownMenuGroup>
    </SplitButton>
  );
}
