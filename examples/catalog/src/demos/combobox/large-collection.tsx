import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  Field,
  FieldDescription,
  FieldLabel,
} from "@robomous/ui-core";

const ITEMS = Array.from({ length: 10_000 }, (_, index) => `Item ${index + 1}`);

/** 10,000 items, with `limit` capping what is rendered; typing narrows the matches, as usual. */
export default function LargeCollection() {
  return (
    <Field className="w-full max-w-xs">
      <FieldLabel htmlFor="combobox-large">Item</FieldLabel>
      <Combobox items={ITEMS} limit={100}>
        <ComboboxInput
          id="combobox-large"
          placeholder="Search 10,000 items"
          aria-describedby="combobox-large-hint"
        />
        <ComboboxContent>
          <ComboboxEmpty>No matching item</ComboboxEmpty>
          <ComboboxList>
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      <FieldDescription id="combobox-large-hint">
        The list shows 100 matches at most; keep typing to narrow it.
      </FieldDescription>
    </Field>
  );
}
