import { Toggle } from "@robomous/ui-core";
import { BookmarkIcon } from "@robomous/ui-core/icons";

/** An independent on/off preference; the label stays put while it flips. */
export default function Overview() {
  return (
    <Toggle variant="outline">
      <BookmarkIcon data-icon="inline-start" />
      Bookmark
    </Toggle>
  );
}
