import { SortableList, SortableListItem } from "@robomous/ui-core";

const CAMERAS = ["cam-01", "cam-02", "cam-07", "cam-11", "cam-14"];

/** `orientation="horizontal"` lays the items in a row that wraps, and Left and Right move them. */
export default function Horizontal() {
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <p id="camera-wall" className="font-medium">
        Camera wall order
      </p>
      <SortableList aria-labelledby="camera-wall" orientation="horizontal">
        {CAMERAS.map((camera) => (
          <SortableListItem key={camera} value={camera} className="font-mono text-xs">
            {camera}
          </SortableListItem>
        ))}
      </SortableList>
    </div>
  );
}
