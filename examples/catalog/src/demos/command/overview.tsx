import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@robomous/ui-core";

/** Typing filters the list; `keywords` lets an item match words that are not in its text. */
export default function Overview() {
  return (
    <Command className="w-full max-w-sm ring-1 ring-foreground/10">
      <CommandInput placeholder="Search items" aria-label="Search items" />
      <CommandList>
        <CommandEmpty>Nothing matches.</CommandEmpty>
        <CommandGroup heading="Fruits">
          <CommandItem value="apple" keywords={["fruit"]}>
            Apple
          </CommandItem>
          <CommandItem value="banana" keywords={["fruit"]}>
            Banana
          </CommandItem>
          <CommandItem value="cherry" keywords={["fruit"]}>
            Cherry
          </CommandItem>
        </CommandGroup>
        <CommandGroup heading="Vegetables">
          <CommandItem value="carrot" keywords={["vegetable"]}>
            Carrot
          </CommandItem>
          <CommandItem value="spinach" keywords={["vegetable"]}>
            Spinach
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  );
}
