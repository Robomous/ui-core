import { Button, Separator } from "@robomous/ui-core";
import {
  AlignCenterIcon,
  AlignLeftIcon,
  AlignRightIcon,
  BoldIcon,
  ItalicIcon,
  UnderlineIcon,
} from "@robomous/ui-core/icons";

/** A short vertical rule splits a dense toolbar into groups: `h-4` opts out of the stretch, `self-center` keeps it on the middle line. */
export default function Toolbar() {
  return (
    <div
      role="toolbar"
      aria-label="Formatting"
      className="flex h-9 w-fit items-center gap-1.5 rounded-lg border px-1"
    >
      <Button variant="ghost" size="icon-sm" aria-label="Bold">
        <BoldIcon />
      </Button>
      <Button variant="ghost" size="icon-sm" aria-label="Italic">
        <ItalicIcon />
      </Button>
      <Button variant="ghost" size="icon-sm" aria-label="Underline">
        <UnderlineIcon />
      </Button>
      <Separator orientation="vertical" className="h-4 data-vertical:self-center" />
      <Button variant="ghost" size="icon-sm" aria-label="Align left">
        <AlignLeftIcon />
      </Button>
      <Button variant="ghost" size="icon-sm" aria-label="Align center">
        <AlignCenterIcon />
      </Button>
      <Button variant="ghost" size="icon-sm" aria-label="Align right">
        <AlignRightIcon />
      </Button>
    </div>
  );
}
