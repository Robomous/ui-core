import * as React from "react";
import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxStatus,
  Field,
  FieldLabel,
} from "@robomous/ui-core";

const PEOPLE = ["Ada Lovelace", "Alan Turing", "Annie Easley", "Grace Hopper", "Margaret Hamilton"];

/** A stand-in for a request: resolves with the people whose name contains the query. */
const search = (query: string) =>
  new Promise<string[]>((resolve) =>
    setTimeout(
      () => resolve(PEOPLE.filter((p) => p.toLowerCase().includes(query.toLowerCase()))),
      600,
    ),
  );

/**
 * A search that loads its items. `filter={null}` hands the filtering to the server, and the
 * `ComboboxStatus` says "Searching" and then how many people came back. It stays mounted and only
 * its text changes, which is what makes a screen reader speak it; the text is written when the
 * request starts and when the results arrive, not on every key.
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

  const message = !query
    ? ""
    : loading
      ? "Searching…"
      : items.length === 0
        ? "No people found"
        : `${items.length} ${items.length === 1 ? "person" : "people"} found`;

  return (
    <Field className="w-full max-w-xs">
      <FieldLabel htmlFor="combobox-async">Person</FieldLabel>
      <Combobox items={items} filter={null} onInputValueChange={setQuery}>
        <ComboboxInput id="combobox-async" placeholder="Search by name" />
        <ComboboxContent>
          <ComboboxStatus>{message}</ComboboxStatus>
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
