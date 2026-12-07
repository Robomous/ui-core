import { ScrollArea, ScrollBar } from "@robomous/ui-core";

const lines = Array.from(
  { length: 20 },
  (_, index) => `Line ${index + 1}: content wide enough to overflow the box sideways as well`,
);

/** Add a horizontal ScrollBar to scroll both axes; the corner where the two meet is drawn for you. */
export default function Both() {
  return (
    <ScrollArea aria-label="Lines" className="h-48 w-56 rounded-lg border">
      <pre className="p-3 font-mono text-xs leading-relaxed">{lines.join("\n")}</pre>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  );
}
