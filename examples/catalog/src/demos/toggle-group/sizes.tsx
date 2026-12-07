import { ToggleGroup, ToggleGroupItem } from "@robomous/ui-core";

/** Set `size` once on the group; every item inherits it, so the segments always match. */
export default function Sizes() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      {(["sm", "default", "lg"] as const).map((size) => (
        <ToggleGroup
          key={size}
          type="single"
          variant="outline"
          size={size}
          defaultValue="two"
          aria-label={`Options, ${size}`}
        >
          <ToggleGroupItem value="one">One</ToggleGroupItem>
          <ToggleGroupItem value="two">Two</ToggleGroupItem>
          <ToggleGroupItem value="three">Three</ToggleGroupItem>
        </ToggleGroup>
      ))}
    </div>
  );
}
