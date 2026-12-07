import {
  Combobox,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
} from "@robomous/ui-core";

const FOODS = [
  { value: "Fruits", items: ["Apple", "Banana", "Cherry"] },
  { value: "Vegetables", items: ["Carrot", "Spinach"] },
];

/** Groups are objects with an `items` array; filtering hides a group once none of its items match. */
export default function Grouped() {
  return (
    <Combobox items={FOODS}>
      <ComboboxInput placeholder="Search foods" aria-label="Food" className="w-full max-w-xs" />
      <ComboboxContent>
        <ComboboxEmpty>No matching foods</ComboboxEmpty>
        <ComboboxList>
          {(group: (typeof FOODS)[number]) => (
            <ComboboxGroup key={group.value} items={group.items}>
              <ComboboxLabel>{group.value}</ComboboxLabel>
              <ComboboxCollection>
                {(item: string) => (
                  <ComboboxItem key={item} value={item}>
                    {item}
                  </ComboboxItem>
                )}
              </ComboboxCollection>
            </ComboboxGroup>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}
