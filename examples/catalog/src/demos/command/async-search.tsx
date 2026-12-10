import * as React from "react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandLoading,
} from "@robomous/ui-core";

const PAGES = [
  "Getting started",
  "Installation",
  "Theming",
  "Tokens",
  "Typography",
  "Accessibility",
  "Migration guide",
];

/** A stand-in for a request: resolves with the pages whose title contains the query. */
const search = (query: string) =>
  new Promise<string[]>((resolve) =>
    setTimeout(
      () => resolve(PAGES.filter((p) => p.toLowerCase().includes(query.toLowerCase()))),
      600,
    ),
  );

/**
 * Results loaded elsewhere: `shouldFilter={false}` stops cmdk filtering, and `CommandLoading` is
 * mounted while the request runs. The status region inside `Command` does the announcing: it says
 * "Loading results" while `CommandLoading` is there, then the count when the items arrive, with no
 * code of your own.
 */
export default function AsyncSearch() {
  const [query, setQuery] = React.useState("");
  const [items, setItems] = React.useState<string[]>([]);
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    if (!query) return;
    let current = true;
    const timer = setTimeout(() => {
      setLoading(true);
      search(query).then((found) => {
        if (!current) return;
        setItems(found);
        setLoading(false);
      });
    }, 250);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [query]);

  return (
    <Command shouldFilter={false} className="w-full max-w-sm ring-1 ring-foreground/10">
      <CommandInput
        placeholder="Search the docs"
        value={query}
        onValueChange={(value) => {
          setQuery(value);
          if (!value) setItems([]);
        }}
      />
      <CommandList>
        {loading && <CommandLoading label="Searching">Searching…</CommandLoading>}
        {!loading && query && items.length === 0 && <CommandEmpty>No pages found.</CommandEmpty>}
        {!loading && items.length > 0 && (
          <CommandGroup heading="Pages">
            {items.map((item) => (
              <CommandItem key={item} value={item}>
                {item}
              </CommandItem>
            ))}
          </CommandGroup>
        )}
      </CommandList>
    </Command>
  );
}
