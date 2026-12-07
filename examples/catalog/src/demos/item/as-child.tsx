import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@robomous/ui-core";
import { ChevronRightIcon, FileTextIcon } from "@robomous/ui-core/icons";

const items = ["Item 1", "Item 2", "Item 3"];

/** `asChild` hands the row's classes to an anchor: the whole item is one link and one tab stop, and the row tints on hover. */
export default function AsChild() {
  return (
    <nav aria-label="Items" className="flex w-full max-w-md flex-col gap-1">
      {items.map((title, index) => (
        <Item key={title} asChild variant="outline">
          <a href={`/items/${index + 1}`}>
            <ItemMedia variant="icon">
              <FileTextIcon />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>{title}</ItemTitle>
              <ItemDescription>A short description of the item.</ItemDescription>
            </ItemContent>
            <ItemActions>
              <ChevronRightIcon className="size-4 text-muted-foreground" aria-hidden="true" />
            </ItemActions>
          </a>
        </Item>
      ))}
    </nav>
  );
}
