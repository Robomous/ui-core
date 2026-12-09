import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  Field,
  FieldLabel,
  useComboboxAnchor,
} from "@robomous/ui-core";
import { useState } from "react";

interface Person {
  value: string;
  label: string;
}

const PEOPLE: Person[] = [
  { value: "alex", label: "Alex Morgan" },
  { value: "sam", label: "Sam Rivera" },
  { value: "jordan", label: "Jordan Lee" },
  { value: "taylor", label: "Taylor Kim" },
];

/** `multiple` collects values into an array; `ComboboxChips` anchors the popup instead of an input. */
export default function MultiSelect() {
  const anchor = useComboboxAnchor();
  const [value, setValue] = useState<Person[]>([PEOPLE[0], PEOPLE[2]]);

  return (
    <Field className="w-full max-w-sm">
      <FieldLabel htmlFor="combobox-multiple">People</FieldLabel>
      <Combobox items={PEOPLE} multiple value={value} onValueChange={setValue}>
        <ComboboxChips ref={anchor}>
          {value.map((person) => (
            <ComboboxChip key={person.value}>{person.label}</ComboboxChip>
          ))}
          <ComboboxChipsInput id="combobox-multiple" placeholder="Add a person" />
        </ComboboxChips>
        <ComboboxContent anchor={anchor}>
          <ComboboxEmpty>No matching people</ComboboxEmpty>
          <ComboboxList>
            {(person: Person) => (
              <ComboboxItem key={person.value} value={person}>
                {person.label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </Field>
  );
}
