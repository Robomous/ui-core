import {
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  SplitButton,
} from "@robomous/ui-core";
import { PlayIcon } from "@robomous/ui-core/icons";

/** `icon` leads the label; a destructive item goes last, under a separator, out of reach of a stray click. */
export default function WithIcon() {
  return (
    <SplitButton
      variant="secondary"
      icon={<PlayIcon data-icon="inline-start" />}
      label="Start"
      menuLabel="More start options"
    >
      <DropdownMenuGroup>
        <DropdownMenuItem>Start</DropdownMenuItem>
        <DropdownMenuItem>Start in preview</DropdownMenuItem>
        <DropdownMenuItem>Schedule</DropdownMenuItem>
      </DropdownMenuGroup>
      <DropdownMenuSeparator />
      <DropdownMenuItem variant="destructive">Cancel queued</DropdownMenuItem>
    </SplitButton>
  );
}
