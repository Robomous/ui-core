import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@robomous/ui-core";
import { FileTextIcon } from "@robomous/ui-core/icons";

const sizes = ["default", "sm", "xs"] as const;

/** `sm` shrinks the icon tile; `xs` shrinks it further and trims the row's padding and the gap inside its content. */
export default function Sizes() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      {sizes.map((size) => (
        <Item key={size} variant="outline" size={size}>
          <ItemMedia variant="icon">
            <FileTextIcon />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>{size}</ItemTitle>
            <ItemDescription>A short description of the item.</ItemDescription>
          </ItemContent>
        </Item>
      ))}
    </div>
  );
}
