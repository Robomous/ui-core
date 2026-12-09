import {
  Item,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemHeader,
  ItemTitle,
} from "@robomous/ui-core";

/** `ItemHeader` and `ItemFooter` each take a full row, above and below the media and content line. */
export default function HeaderFooter() {
  return (
    <Item variant="outline" className="w-full max-w-md">
      <ItemHeader>
        <span className="text-muted-foreground">Header</span>
      </ItemHeader>
      <ItemContent>
        <ItemTitle>Item title</ItemTitle>
        <ItemDescription>A short description of the item.</ItemDescription>
      </ItemContent>
      <ItemFooter>
        <span className="text-muted-foreground">Footer</span>
      </ItemFooter>
    </Item>
  );
}
