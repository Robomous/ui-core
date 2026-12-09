import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@robomous/ui-core";
import { FilePlusIcon, FolderOpenIcon, SettingsIcon, UserIcon } from "@robomous/ui-core/icons";

/** Icons say what kind, `CommandShortcut` shows the key, and `disabled` dims what is unavailable. */
export default function Inline() {
  return (
    <Command className="w-full max-w-sm ring-1 ring-foreground/10">
      <CommandInput placeholder="Search a command" aria-label="Search a command" />
      <CommandList>
        <CommandEmpty>Nothing matches.</CommandEmpty>
        <CommandGroup heading="File">
          <CommandItem value="new file">
            <FilePlusIcon />
            New file
            <CommandShortcut>⌘N</CommandShortcut>
          </CommandItem>
          <CommandItem value="open file">
            <FolderOpenIcon />
            Open file
            <CommandShortcut>⌘O</CommandShortcut>
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Account">
          <CommandItem value="profile">
            <UserIcon />
            Profile
          </CommandItem>
          <CommandItem value="settings">
            <SettingsIcon />
            Settings
            <CommandShortcut>⌘,</CommandShortcut>
          </CommandItem>
          <CommandItem value="billing" disabled>
            <UserIcon />
            Billing
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  );
}
