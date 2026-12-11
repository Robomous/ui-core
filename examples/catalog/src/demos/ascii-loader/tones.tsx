import { AsciiLoader } from "@robomous/ui-core";

/** `tone="inherit"` draws every glyph in the text colour, so a status colour tints the label and the glyphs together. */
export default function Tones() {
  return (
    <div className="flex flex-col gap-3 text-xs">
      <AsciiLoader>Accent, the default</AsciiLoader>
      <AsciiLoader tone="inherit" className="text-muted-foreground">
        Syncing in the background
      </AsciiLoader>
      <AsciiLoader tone="inherit" className="text-warning">
        Retrying in 30 s
      </AsciiLoader>
    </div>
  );
}
