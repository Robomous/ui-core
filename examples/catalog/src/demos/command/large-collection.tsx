import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@robomous/ui-core";
import { useMemo, useState } from "react";

const WORDS = ["Café", "Crème", "Jalapeño", "Pâté", "Tomato"];
const ITEMS = Array.from(
  { length: 10_000 },
  (_, index) => `${WORDS[index % WORDS.length]} ${index + 1}`,
);
const LIMIT = 100;

/** Lowercases and drops accents, so "cafe" finds "Café". */
const fold = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

/**
 * With `shouldFilter={false}` cmdk renders what it is given, so the demo filters 10,000 items itself
 * and mounts only the first 100 matches.
 */
export default function LargeCollection() {
  const [search, setSearch] = useState("");
  const matches = useMemo(() => {
    const query = fold(search.trim());
    return ITEMS.filter((item) => fold(item).includes(query));
  }, [search]);

  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Command shouldFilter={false} className="ring-1 ring-foreground/10">
        <CommandInput
          value={search}
          onValueChange={setSearch}
          placeholder="Search 10,000 items"
          aria-label="Search 10,000 items"
        />
        <CommandList>
          <CommandEmpty>Nothing matches.</CommandEmpty>
          <CommandGroup>
            {matches.slice(0, LIMIT).map((item) => (
              <CommandItem key={item} value={item}>
                {item}
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </Command>
      <p className="text-muted-foreground tabular-nums">
        {matches.length > LIMIT
          ? `Showing the first ${LIMIT} of ${matches.length.toLocaleString("en-US")} matches.`
          : `${matches.length.toLocaleString("en-US")} matches.`}
      </p>
    </div>
  );
}
