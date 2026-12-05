import { SortableList, SortableListItem } from "@robomous/ui-core";

/** Each item is a SortableListItem with a stable `value`. Drag one, or focus it and press Space, an arrow and Space. */
export default function Basic() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <p id="augmentation-order" className="font-medium">
        Augmentation order
      </p>
      <SortableList aria-labelledby="augmentation-order">
        <SortableListItem value="resize">Resize to 640 px</SortableListItem>
        <SortableListItem value="flip">Horizontal flip</SortableListItem>
        <SortableListItem value="jitter">Color jitter</SortableListItem>
        <SortableListItem value="crop">Random crop</SortableListItem>
        <SortableListItem value="normalize">Normalize</SortableListItem>
      </SortableList>
    </div>
  );
}
