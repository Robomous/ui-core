import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@robomous/ui-core";

/** Two trigger heights: `default` and `sm`. */
export default function Sizes() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Select defaultValue="option-1">
        <SelectTrigger className="w-40" aria-label="Default size">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="option-1">Default</SelectItem>
          <SelectItem value="option-2">Option 2</SelectItem>
        </SelectContent>
      </Select>
      <Select defaultValue="option-1">
        <SelectTrigger size="sm" className="w-40" aria-label="Small size">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="option-1">Small</SelectItem>
          <SelectItem value="option-2">Option 2</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
