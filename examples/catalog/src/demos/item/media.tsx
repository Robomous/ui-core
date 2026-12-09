import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@robomous/ui-core";
import { FileTextIcon } from "@robomous/ui-core/icons";

/** `ItemMedia` `variant`: `default` leaves leading content unstyled, `icon` sizes an icon, `image` crops an image to a fixed square. */
export default function Media() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <Item variant="outline">
        <ItemMedia>
          <span aria-hidden="true" className="size-2 rounded-full bg-success" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Default</ItemTitle>
          <ItemDescription>Unstyled leading content, such as a status dot.</ItemDescription>
        </ItemContent>
      </Item>
      <Item variant="outline">
        <ItemMedia variant="icon">
          <FileTextIcon />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Icon</ItemTitle>
          <ItemDescription>An icon on a muted tile.</ItemDescription>
        </ItemContent>
      </Item>
      <Item variant="outline">
        <ItemMedia variant="image">
          <img src="/assets/frames/dock.svg" alt="" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Image</ItemTitle>
          <ItemDescription>An image cropped to a fixed square.</ItemDescription>
        </ItemContent>
      </Item>
    </div>
  );
}
