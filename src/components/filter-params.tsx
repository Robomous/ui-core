"use client";

import * as React from "react";
import { Command as CommandPrimitive, useCommandState } from "cmdk";
import { InfoIcon, ListFilterIcon, XIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { replaceSearch, subscribeToAddress } from "../lib/address.js";
import {
  readFilterParams,
  writeFilterParams,
  type FilterValues,
} from "../lib/filter-params-url.js";
import { Button } from "./button.js";
import { CommandEmpty, CommandGroup, CommandItem, CommandList } from "./command.js";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "./hover-card.js";
import { Popover, PopoverContent, PopoverTrigger } from "./popover.js";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select.js";

/**
 * One choice of a filter: the value in the URL and the words in the pill.
 *
 * @deprecated Since 0.7, with `FilterParamsBar`; removed in 0.8. Use `FilterBarOption` (MIGRATION-0.7.md).
 */
interface FilterOption {
  value: string;
  label: string;
}

/**
 * A constraint the bar can apply. `id` is the URL parameter it owns.
 *
 * @deprecated Since 0.7, with `FilterParamsBar`; removed in 0.8. Use `FilterBarFilter` (MIGRATION-0.7.md).
 */
interface FilterDefinition {
  id: string;
  label: string;
  options: FilterOption[];
  /** An option value worth offering before anyone picks one, drawn as a dashed pill. */
  suggestion?: string;
  /** Page context that shows but cannot be changed or removed. */
  readonly?: boolean;
  /** Why a readonly filter is there, in a hover card on its pill. */
  note?: React.ReactNode;
}

/** No filters: what the server renders and the first render of a hydrating client must match. */
const NO_FILTERS: FilterValues = {};
const getServerSnapshot = () => NO_FILTERS;

/**
 * Filter state kept in the URL, so a filtered list survives a refresh and can
 * be linked. It reads and writes only the parameters named in `ids`, so
 * removing a filter never clears unrelated page state. History entries are
 * replaced, not pushed: the back button leaves the page, not the last click.
 *
 * On the server, and in the first render of a client that hydrates server
 * markup, there are no filters; the address is read right after hydration, so
 * the markup matches. A client-only render shows the address from its first
 * render.
 *
 * It writes `window.history` itself, which a router does not observe. In an
 * app with a router, keep the state in the router's search params instead,
 * with `readFilterParams` and `writeFilterParams`, and pass the result to
 * `FilterParamsBar` as `values` and `onValuesChange`.
 *
 * @deprecated Since 0.7, with `FilterParamsBar`; removed in 0.8. Use `useFilterBarParams` with
 * `FilterBar`, which keeps several values, date ranges and number ranges in the URL. See
 * MIGRATION-0.7.md, *FilterParamsBar becomes FilterBar*.
 */
function useFilterParams(ids: string[]): [FilterValues, (next: FilterValues) => void] {
  const key = ids.join("\u0000");
  // `getSnapshot` must return the same object until the address changes, so the
  // parsed values are kept by the ids and the search string they came from.
  const cache = React.useRef<{ key: string; search: string; values: FilterValues } | null>(null);

  const getSnapshot = React.useCallback((): FilterValues => {
    const search = window.location.search;
    const cached = cache.current;
    if (cached && cached.key === key && cached.search === search) return cached.values;
    const values = readFilterParams(new URLSearchParams(search), key.split("\u0000"));
    cache.current = { key, search, values };
    return values;
  }, [key]);

  const values = React.useSyncExternalStore(subscribeToAddress, getSnapshot, getServerSnapshot);

  const update = React.useCallback(
    (next: FilterValues) => {
      const current = new URLSearchParams(window.location.search);
      replaceSearch(writeFilterParams(current, next, key.split("\u0000")));
    },
    [key],
  );

  return [values, update];
}

const pill =
  "inline-flex h-7 max-w-full items-center gap-1 rounded-mark border px-2.5 text-xs/relaxed whitespace-nowrap";

/**
 * What a screen reader is not otherwise told: how many options match, or that
 * none do. cmdk's own empty message is `role="presentation"`, and text that
 * appears is not announced, so the count lives in a region that is always there.
 */
function MatchStatus({
  noMatchesLabel,
  matchCountLabel,
}: {
  noMatchesLabel: string;
  matchCountLabel: (count: number) => string;
}) {
  const count = useCommandState((state) => state.filtered.count);
  return (
    <div role="status" className="sr-only">
      {count === 0 ? noMatchesLabel : matchCountLabel(count)}
    </div>
  );
}

/**
 * A filter bar: an Add filter button and one pill per applied filter. The
 * button opens a searchable list of the chosen filter's options, with a picker
 * to switch filters in the same place. Controlled with `values` and
 * `onValuesChange` — pair it with `useFilterParams` to keep the state in the
 * URL — or left to itself with `defaultValues`.
 *
 * @deprecated Since 0.7; removed in 0.8. Use `FilterBar`: quick filters as pills, several values
 * per filter, date and number ranges, a search field and a result count. See MIGRATION-0.7.md,
 * *FilterParamsBar becomes FilterBar*.
 */
function FilterParamsBar({
  className,
  filters,
  values: valuesProp,
  defaultValues,
  onValuesChange,
  addLabel = "Add filter",
  filterByLabel = "Filter by",
  searchPlaceholder = "Filter to…",
  searchLabel = (filter) => `Search ${filter} options`,
  optionsLabel = (filter) => `${filter} options`,
  noMatchesLabel = "No matches.",
  matchCountLabel = (count) => `${count} ${count === 1 ? "option" : "options"}`,
  applyLabel = "Apply",
  removeLabel = (filter) => `Remove ${filter} filter`,
  fixedLabel = (filter) => `Why ${filter} is fixed`,
  filterSetLabel = (filter, option) => `${filter} filter set to ${option}.`,
  filterRemovedLabel = (filter) => `${filter} filter removed.`,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  /** The filters the reader can add: each has an `id` (its URL parameter), a `label` and `options`. */
  filters: FilterDefinition[];
  /** The chosen options by filter key, to control the bar. Pair it with `onValuesChange`. */
  values?: FilterValues;
  /** The chosen options a bar that is not controlled starts with. */
  defaultValues?: FilterValues;
  /** Runs with the new values whenever the reader adds, changes or removes a filter. */
  onValuesChange?: (values: FilterValues) => void;
  /** The label of the button that adds a filter. */
  addLabel?: string;
  /** The accessible name of the picker that switches between filters in the popover. */
  filterByLabel?: string;
  /** The placeholder of the field that narrows a filter's options. */
  searchPlaceholder?: string;
  /** The accessible name of the options search, from the label of the filter being edited. */
  searchLabel?: (filter: string) => string;
  /** The accessible name of the list of options, from the label of the filter being edited. */
  optionsLabel?: (filter: string) => string;
  /** What the status region says when no option matches the text typed. */
  noMatchesLabel?: string;
  /** What the status region says when some options match, from how many. */
  matchCountLabel?: (count: number) => string;
  /** The `sr-only` word ahead of a suggestion's text: the button applies that filter. */
  applyLabel?: string;
  /** The accessible name of a pill's remove button, from the filter's label. */
  removeLabel?: (filter: string) => string;
  /** The accessible name of the button of a fixed pill that shows its note, from the filter's label. */
  fixedLabel?: (filter: string) => string;
  /** What the bar announces after a filter is set, from the filter's label and the option's. */
  filterSetLabel?: (filter: string, option: string) => string;
  /** What the bar announces after a filter is removed, from the filter's label. */
  filterRemovedLabel?: (filter: string) => string;
}) {
  const [valuesState, setValuesState] = React.useState<FilterValues>(defaultValues ?? {});
  const values = valuesProp ?? valuesState;
  const editable = filters.filter((filter) => !filter.readonly);
  const [open, setOpen] = React.useState(false);
  const [activeId, setActiveId] = React.useState(editable[0]?.id ?? "");
  const [search, setSearch] = React.useState("");
  const [announcement, setAnnouncement] = React.useState("");
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const searchRef = React.useRef<HTMLInputElement>(null);
  const pickedFilter = React.useRef(false);
  const noteId = React.useId();
  const active = editable.find((filter) => filter.id === activeId) ?? editable[0];

  const labelOf = (filter: FilterDefinition, value: string) =>
    filter.options.find((option) => option.value === value)?.label ?? value;

  // A pill that appears or goes is a change a screen reader user, focused on a
  // button, never sees, so the bar says what happened.
  const setValue = (filter: FilterDefinition, value: string | undefined) => {
    const next = { ...values, [filter.id]: value };
    if (valuesProp === undefined) setValuesState(next);
    onValuesChange?.(next);
    setAnnouncement(
      value
        ? filterSetLabel(filter.label, labelOf(filter, value))
        : filterRemovedLabel(filter.label),
    );
  };

  // A pill's own button is gone once it is pressed, and focus on a removed
  // element falls to the page. Keep it in the bar, on the button that adds.
  const keepFocusInBar = (button: HTMLElement) => {
    if (document.activeElement === button) triggerRef.current?.focus();
  };

  return (
    <div
      data-slot="filter-params-bar"
      className={cn("flex flex-wrap items-center gap-2", className)}
      {...props}
    >
      {editable.length > 0 && (
        <Popover
          open={open}
          onOpenChange={(next) => {
            setOpen(next);
            if (!next) setSearch("");
          }}
        >
          <PopoverTrigger asChild>
            <Button ref={triggerRef} variant="outline" className="h-7 rounded-mark pr-3 pl-2.5">
              <ListFilterIcon data-icon="inline-start" />
              {addLabel}
            </Button>
          </PopoverTrigger>
          <PopoverContent
            align="start"
            aria-label={addLabel}
            className="w-80 gap-0 overflow-hidden p-0"
            // The point of opening is to type: land in the search, not on the
            // filter picker, where a letter would choose another filter.
            onOpenAutoFocus={(event) => {
              event.preventDefault();
              searchRef.current?.focus();
            }}
          >
            <CommandPrimitive
              className="flex flex-col"
              label={searchLabel(active?.label ?? "")}
              loop
            >
              <div className="flex h-9 items-center border-b">
                <Select
                  value={active?.id}
                  onValueChange={(id) => {
                    setActiveId(id);
                    setSearch("");
                    pickedFilter.current = true;
                  }}
                >
                  <SelectTrigger
                    aria-label={filterByLabel}
                    className="h-full! shrink-0 rounded-none border-0 border-r bg-transparent px-3 shadow-none focus-visible:ring-0 dark:bg-transparent"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent
                    position="popper"
                    align="start"
                    // The list is a portal inside the cmdk root as far as React
                    // is concerned, so an Enter that chooses a filter would
                    // bubble up and apply the highlighted option as well.
                    onKeyDown={(event) => event.stopPropagation()}
                    // After choosing a filter the next move is its options.
                    onCloseAutoFocus={(event) => {
                      if (!pickedFilter.current) return;
                      pickedFilter.current = false;
                      event.preventDefault();
                      searchRef.current?.focus();
                    }}
                  >
                    {editable.map((filter) => (
                      <SelectItem key={filter.id} value={filter.id}>
                        {filter.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <CommandPrimitive.Input
                  ref={searchRef}
                  value={search}
                  onValueChange={setSearch}
                  placeholder={searchPlaceholder}
                  className="h-full min-w-0 flex-1 bg-transparent px-3 text-xs/relaxed outline-hidden placeholder:text-muted-foreground"
                />
              </div>
              <MatchStatus noMatchesLabel={noMatchesLabel} matchCountLabel={matchCountLabel} />
              <CommandList className="max-h-64 p-1" label={optionsLabel(active?.label ?? "")}>
                <CommandEmpty aria-hidden>{noMatchesLabel}</CommandEmpty>
                <CommandGroup className="p-0">
                  {active?.options.map((option) => {
                    const checked = values[active.id] === option.value;
                    return (
                      <CommandItem
                        key={option.value}
                        value={option.label}
                        data-checked={checked}
                        aria-checked={checked}
                        onSelect={() => {
                          setValue(active, checked ? undefined : option.value);
                          setOpen(false);
                          setSearch("");
                        }}
                      >
                        {option.label}
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
              </CommandList>
            </CommandPrimitive>
          </PopoverContent>
        </Popover>
      )}
      {filters.map((filter) => {
        const value = values[filter.id];
        if (value) {
          return (
            <span key={filter.id} data-slot="filter-params-pill" className={pill}>
              <span className="text-muted-foreground">{filter.label}</span>
              <span className="truncate font-medium">{labelOf(filter, value)}</span>
              {filter.readonly ? (
                filter.note && (
                  <HoverCard openDelay={150} closeDelay={100}>
                    <HoverCardTrigger asChild>
                      <button
                        type="button"
                        aria-label={fixedLabel(filter.label)}
                        aria-describedby={`${noteId}-${filter.id}`}
                        className="-mr-1 grid size-5 place-items-center rounded-mark text-muted-foreground outline-none hover:text-foreground focus-visible:focus-ring"
                      >
                        <InfoIcon aria-hidden className="size-3.5" />
                      </button>
                    </HoverCardTrigger>
                    <HoverCardContent align="start" className="w-64">
                      {filter.note}
                    </HoverCardContent>
                    {/* The card is a portal that exists only while open, so the
                        button is described by a copy that is always there.
                        Hidden, not sr-only: aria-describedby still reads it,
                        and a link inside the note takes no invisible tab stop. */}
                    <span id={`${noteId}-${filter.id}`} hidden>
                      {filter.note}
                    </span>
                  </HoverCard>
                )
              ) : (
                <button
                  type="button"
                  aria-label={removeLabel(filter.label)}
                  onClick={(event) => {
                    keepFocusInBar(event.currentTarget);
                    setValue(filter, undefined);
                  }}
                  className="-mr-1 grid size-5 place-items-center rounded-mark text-muted-foreground transition-colors duration-150 ease-out outline-none hover:bg-muted hover:text-foreground focus-visible:focus-ring"
                >
                  <XIcon aria-hidden className="size-3" />
                </button>
              )}
            </span>
          );
        }
        if (filter.suggestion && !filter.readonly) {
          return (
            <button
              key={filter.id}
              type="button"
              data-slot="filter-params-suggestion"
              onClick={(event) => {
                keepFocusInBar(event.currentTarget);
                setValue(filter, filter.suggestion);
              }}
              className={cn(
                pill,
                "border-dashed text-muted-foreground transition-colors duration-150 ease-out outline-none hover:border-solid hover:text-foreground focus-visible:focus-ring",
              )}
            >
              <span className="sr-only">{applyLabel}</span> {filter.label}{" "}
              <span className="font-medium">{labelOf(filter, filter.suggestion)}</span>
            </button>
          );
        }
        return null;
      })}
      <span role="status" className="sr-only">
        {announcement}
      </span>
    </div>
  );
}

export { FilterParamsBar, useFilterParams };
export type { FilterDefinition, FilterOption, FilterValues };
