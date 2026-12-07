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

const FRUITS = ["Apple", "Banana", "Blueberry", "Cherry", "Grape", "Raspberry", "Strawberry"];

/** Filters as you type; `ComboboxList` takes a function child, one call per matching item. */
export default function SingleSelect() {
  return (
    <Field className="w-full max-w-xs">
      <FieldLabel htmlFor="combobox-fruit">Fruit</FieldLabel>
      <Combobox items={FRUITS}>
        <ComboboxInput id="combobox-fruit" placeholder="Filter by name" />
        <ComboboxContent>
          <ComboboxEmpty>No matching fruit</ComboboxEmpty>
          <ComboboxList>
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </Field>
  );
}
