import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger,
} from "@robomous/ui-core";
import { CopyIcon, EyeIcon, SendIcon, Trash2Icon } from "@robomous/ui-core/icons";

/** Right-click the area, or long-press on touch, and the menu opens at the pointer. */
export default function Overview() {
  return (
    <ContextMenu>
      <ContextMenuTrigger
        tabIndex={0}
        className="flex h-36 w-full max-w-xs items-center justify-center rounded-lg border border-dashed text-muted-foreground outline-none select-none focus-visible:focus-ring"
      >
        Right-click here
      </ContextMenuTrigger>
      <ContextMenuContent className="w-52">
        <ContextMenuGroup>
          <ContextMenuItem>
            <EyeIcon />
            Open
          </ContextMenuItem>
          <ContextMenuItem>
            <CopyIcon />
            Copy link
            <ContextMenuShortcut>⌘C</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem>
            <SendIcon />
            Share
          </ContextMenuItem>
        </ContextMenuGroup>
        <ContextMenuSeparator />
        <ContextMenuItem variant="destructive">
          <Trash2Icon />
          Delete
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}
