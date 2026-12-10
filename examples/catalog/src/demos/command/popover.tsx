import {
  Button,
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  Field,
  FieldLabel,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@robomous/ui-core";
import { ChevronsUpDownIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

const FRUITS = ["Apple", "Banana", "Blueberry", "Cherry", "Grape"];

/** A searchable picker: `Command` inside a `Popover`, with `data-checked` drawing the tick on the current choice. */
export default function InPopover() {
  const [open, setOpen] = useState(false);
  const [fruit, setFruit] = useState("Apple");

  return (
    <Field className="w-full max-w-xs">
      <FieldLabel htmlFor="fruit-picker">Fruit</FieldLabel>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            id="fruit-picker"
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between"
          >
            {fruit}
            <ChevronsUpDownIcon data-icon="inline-end" />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          aria-label="Fruit"
          className="w-(--radix-popover-trigger-width) p-0"
        >
          <Command>
            <CommandInput placeholder="Search fruit" aria-label="Search fruit" />
            <CommandList>
              <CommandEmpty>No fruit found.</CommandEmpty>
              <CommandGroup>
                {FRUITS.map((item) => (
                  <CommandItem
                    key={item}
                    value={item}
                    data-checked={fruit === item}
                    onSelect={() => {
                      setFruit(item);
                      setOpen(false);
                    }}
                  >
                    {item}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </Field>
  );
}
