import { ToggleGroup, ToggleGroupItem } from "@robomous/ui-core";
import { LayoutGridIcon, ListIcon, TableIcon } from "@robomous/ui-core/icons";

/** `type="single"` keeps at most one segment pressed; pressing the active one turns it off again. */
export default function Single() {
  return (
    <ToggleGroup type="single" defaultValue="grid" aria-label="Layout">
      <ToggleGroupItem value="grid" aria-label="Grid">
        <LayoutGridIcon />
      </ToggleGroupItem>
      <ToggleGroupItem value="list" aria-label="List">
        <ListIcon />
      </ToggleGroupItem>
      <ToggleGroupItem value="table" aria-label="Table">
        <TableIcon />
      </ToggleGroupItem>
    </ToggleGroup>
  );
}
