import { DropdownMenuGroup, DropdownMenuItem, SplitButton } from "@robomous/ui-core";

/** `menuAlign="end"` when the button sits at the right edge, so the menu opens inward. */
export default function MenuAlignment() {
  return (
    <div className="flex w-full max-w-md items-center justify-between gap-4">
      <SplitButton variant="outline" label="Start" menuLabel="More options, aligned to start">
        <DropdownMenuGroup>
          <DropdownMenuItem>Option 1</DropdownMenuItem>
          <DropdownMenuItem>Option 2</DropdownMenuItem>
        </DropdownMenuGroup>
      </SplitButton>
      <SplitButton
        variant="outline"
        label="End"
        menuLabel="More options, aligned to end"
        menuAlign="end"
      >
        <DropdownMenuGroup>
          <DropdownMenuItem>Option 1</DropdownMenuItem>
          <DropdownMenuItem>Option 2</DropdownMenuItem>
        </DropdownMenuGroup>
      </SplitButton>
    </div>
  );
}
