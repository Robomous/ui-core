import { Badge, SortableList, SortableListItem } from "@robomous/ui-core";
import { CpuIcon } from "@robomous/ui-core/icons";

const STAGES = [
  { id: "detector", name: "detector-v3.2", note: "boxes", latency: "18 ms", first: true },
  { id: "tracker", name: "bytetrack", note: "track ids", latency: "4 ms" },
  { id: "classifier", name: "damage-cls-v1", note: "box condition", latency: "9 ms" },
  { id: "ocr", name: "label-ocr", note: "pallet tags", latency: "22 ms" },
];

const NAMES = Object.fromEntries(STAGES.map(({ id, name }) => [id, name]));

/**
 * An item holds whatever describes it, such as an icon, text and a Badge, but no control of its own.
 * `itemLabel` gives it a short name to announce, instead of all of its text.
 */
export default function CustomContent() {
  return (
    <SortableList
      aria-label="Inference stages"
      itemLabel={(value) => NAMES[value]}
      className="w-full max-w-sm"
    >
      {STAGES.map(({ id, name, note, latency, first }) => (
        <SortableListItem key={id} value={id} className="py-2">
          <CpuIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="truncate font-mono text-xs">{name}</span>
            <span className="text-xs text-muted-foreground">{note}</span>
          </div>
          {first ? <Badge variant="secondary">first pass</Badge> : null}
          <span className="text-xs text-muted-foreground tabular-nums">{latency}</span>
        </SortableListItem>
      ))}
    </SortableList>
  );
}
