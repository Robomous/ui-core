import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  Field,
  FieldLabel,
} from "@robomous/ui-core";

interface Person {
  value: string;
  label: string;
}

const PEOPLE: Person[] = [
  { value: "alex", label: "Alex Morgan" },
  { value: "sam", label: "Sam Rivera" },
  { value: "jordan", label: "Jordan Lee" },
  { value: "taylor", label: "Taylor Kim" },
  { value: "casey", label: "Casey Nguyen" },
];

/** Type to narrow a list too long to scan; items can be objects with a `label`. */
export default function Overview() {
  return (
    <Field className="w-full max-w-xs">
      <FieldLabel htmlFor="combobox-person">Person</FieldLabel>
      <Combobox items={PEOPLE}>
        <ComboboxInput id="combobox-person" placeholder="Search by name" />
        <ComboboxContent>
          <ComboboxEmpty>No matching people</ComboboxEmpty>
          <ComboboxList>
            {(item: Person) => (
              <ComboboxItem key={item.value} value={item}>
                {item.label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </Field>
  );
}
