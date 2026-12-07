import { Toggle } from "@robomous/ui-core";
import { BoldIcon, ItalicIcon, UnderlineIcon } from "@robomous/ui-core/icons";

/** An icon and a word read as one control; `data-icon` pads the icon the way it does on a Button. */
export default function WithALabel() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Toggle variant="outline" defaultPressed>
        <BoldIcon data-icon="inline-start" />
        Bold
      </Toggle>
      <Toggle variant="outline">
        <ItalicIcon data-icon="inline-start" />
        Italic
      </Toggle>
      <Toggle variant="outline">
        <UnderlineIcon data-icon="inline-start" />
        Underline
      </Toggle>
    </div>
  );
}
