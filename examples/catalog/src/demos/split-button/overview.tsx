import { DropdownMenuGroup, DropdownMenuItem, SplitButton } from "@robomous/ui-core";

/** The default action is one click; its close variants sit behind the chevron. */
export default function Overview() {
  return (
    <SplitButton label="Save" menuLabel="More save options">
      <DropdownMenuGroup>
        <DropdownMenuItem>Save</DropdownMenuItem>
        <DropdownMenuItem>Save as draft</DropdownMenuItem>
        <DropdownMenuItem>Save and close</DropdownMenuItem>
      </DropdownMenuGroup>
    </SplitButton>
  );
}
