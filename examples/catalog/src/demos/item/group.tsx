import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from "@robomous/ui-core";
import { FileTextIcon } from "@robomous/ui-core/icons";
import { Fragment } from "react";

const items = ["Item 1", "Item 2", "Item 3"];

/** `ItemGroup` is a list and each `Item` in it a list item; `ItemSeparator` sits between rows in place of each item's own border. */
export default function Group() {
  return (
    <ItemGroup className="w-full max-w-md gap-0 rounded-lg border p-1">
      {items.map((title, index) => (
        <Fragment key={title}>
          {index > 0 ? <ItemSeparator className="my-0" /> : null}
          <Item>
            <ItemMedia variant="icon">
              <FileTextIcon />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>{title}</ItemTitle>
              <ItemDescription>A short description of the item.</ItemDescription>
            </ItemContent>
          </Item>
        </Fragment>
      ))}
    </ItemGroup>
  );
}
