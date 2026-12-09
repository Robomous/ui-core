import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@robomous/ui-core";
import { useState } from "react";

const FRUITS = ["Apple", "Banana", "Cherry"];

/** With `value` and `onValueChange` the selection lives in your state; it is `null` when empty. */
export default function Controlled() {
  const [value, setValue] = useState<string | null>("Apple");

  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <Combobox items={FRUITS} value={value} onValueChange={setValue}>
        <ComboboxInput showClear placeholder="Pick a fruit" aria-label="Fruit" />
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
      <p className="text-muted-foreground">Selected: {value ?? "none"}</p>
    </div>
  );
}
