import { DropdownMenuGroup, DropdownMenuItem, SplitButton } from "@robomous/ui-core";

const variants = [
  { variant: "default", label: "Default" },
  { variant: "secondary", label: "Secondary" },
  { variant: "outline", label: "Outline" },
] as const;
const sizes = ["sm", "default", "lg"] as const;

/** `default`, `secondary` and `outline` at the three sizes; the chevron always matches its sibling's height. */
export default function Default() {
  return (
    <div className="flex flex-col gap-4">
      {sizes.map((size) => (
        <div key={size} className="flex flex-wrap items-center gap-4">
          {variants.map(({ variant, label }) => (
            <SplitButton
              key={variant}
              variant={variant}
              size={size}
              label={label}
              menuLabel={`More ${label.toLowerCase()} options, ${size}`}
            >
              <DropdownMenuGroup>
                <DropdownMenuItem>{label}</DropdownMenuItem>
                <DropdownMenuItem>{label} as draft</DropdownMenuItem>
              </DropdownMenuGroup>
            </SplitButton>
          ))}
        </div>
      ))}
    </div>
  );
}
