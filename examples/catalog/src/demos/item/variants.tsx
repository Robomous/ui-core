import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@robomous/ui-core";
import { FileTextIcon } from "@robomous/ui-core/icons";

const variants = ["default", "outline", "muted"] as const;

/** Three variants: `default` is borderless, `outline` draws a border, `muted` fills with the muted surface. */
export default function Variants() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      {variants.map((variant) => (
        <Item key={variant} variant={variant}>
          <ItemMedia variant="icon">
            <FileTextIcon />
          </ItemMedia>
          <ItemContent>
            <ItemTitle className="capitalize">{variant}</ItemTitle>
            <ItemDescription>A short description of the item.</ItemDescription>
          </ItemContent>
        </Item>
      ))}
    </div>
  );
}
