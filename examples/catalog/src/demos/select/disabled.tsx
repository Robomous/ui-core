import {
  Field,
  FieldLabel,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@robomous/ui-core";

/** A disabled select keeps its value but nothing responds to a press. */
export default function Disabled() {
  return (
    <Field data-disabled className="w-full max-w-xs">
      <FieldLabel htmlFor="select-disabled">Option</FieldLabel>
      <Select defaultValue="option-1" disabled>
        <SelectTrigger id="select-disabled" className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="option-1">Option 1</SelectItem>
          <SelectItem value="option-2">Option 2</SelectItem>
        </SelectContent>
      </Select>
    </Field>
  );
}
