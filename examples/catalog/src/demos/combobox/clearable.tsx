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

const FRUITS = ["Apple", "Banana", "Cherry"];

/** `showClear` swaps the trigger chevron for a clear button once a value is picked. */
export default function Clearable() {
  return (
    <Field className="w-full max-w-xs">
      <FieldLabel htmlFor="combobox-clearable">Fruit</FieldLabel>
      <Combobox items={FRUITS} defaultValue="Apple">
        <ComboboxInput id="combobox-clearable" showClear placeholder="Pick a fruit" />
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
