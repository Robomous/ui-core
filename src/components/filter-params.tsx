"use client";

import * as React from "react";
import { Command as CommandPrimitive, useCommandState } from "cmdk";
import { ChevronLeftIcon, ChevronRightIcon, InfoIcon, ListFilterIcon, XIcon } from "lucide-react";

import { cn } from "cn";
import {
  filterValueList,
  readFilterParams,
  writeFilterParams,
  type FilterParamsOptions,
  type FilterValues,
} from "../lib/filter-params-url.js";
import { Button } from "./button.js";
import { CommandEmpty, CommandGroup, CommandItem, CommandList } from "./command.js";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "./drawer.js";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "./hover-card.js";
import { Popover, PopoverContent, PopoverTrigger } from "./popover.js";

/** One choice of a filter: the value in the URL and the words in the token. */
interface FilterOption {
  value: string;
  label: string;
  /**
   * What a token shows for this option when it lists several values ("Zone A, B"), where the
   * label ("A · Inbound") would be too long. The label when absent.
   */
  short?: string;
}

/** A constraint the bar can apply. `id` is the URL parameter it owns. */
interface FilterDefinition {
  id: string;
  label: string;
  options: FilterOption[];
  /**
   * Whether the filter holds several values at once. Its value is then a list, emitted in the
   * options' order (`["running", "paused"]`), and picking an option adds or removes it rather than
   * replacing the one before. A filter without it holds one value, a string, as before.
   */
  multiple?: boolean;
  /** An option value worth offering before anyone picks one, drawn as a dashed token. */
  suggestion?: string;
  /** Page context that shows but cannot be changed or removed. */
  readonly?: boolean;
  /** Why a readonly filter is there, in a hover card on its token. */
  note?: React.ReactNode;
}

/** The most tokens the row shows; the rest wait behind "+n" however wide the row is. */
const MAX_TOKENS = 5;
/** How long a count must stay the same before it is spoken, in milliseconds. */
const SETTLE_MS = 500;
/** The ease-out every reflow uses: quick to leave, soft to land. */
const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)";
/** Below this width the "+n" list opens as a bottom drawer, with thumb-sized rows. */
const NARROW_QUERY = "(max-width: 639px)";

/** No filters: what the server renders and the first render of a hydrating client must match. */
const NO_FILTERS: FilterValues = {};
const getServerSnapshot = () => NO_FILTERS;

/** The hooks mounted on this page. A write by one tells the others to read the address again. */
const writeListeners = new Set<() => void>();

function subscribeToAddress(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  writeListeners.add(onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    writeListeners.delete(onChange);
  };
}

/**
 * Filter state kept in the URL, so a filtered list survives a refresh and can
 * be linked. It reads and writes only the parameters named in `ids`, so
 * removing a filter never clears unrelated page state. History entries are
 * replaced, not pushed: the back button leaves the page, not the last click.
 *
 * A filter that holds several values (`FilterDefinition.multiple`) is named in
 * `options.multiple`: it is read as a list and written comma-separated in one
 * parameter, `?status=running,paused`. Every other id holds one string.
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
 */
function useFilterParams(
  ids: string[],
  options: FilterParamsOptions = {},
): [FilterValues, (next: FilterValues) => void] {
  const key = ids.join("\u0000");
  const multipleKey = (options.multiple ?? []).join("\u0000");
  // `getSnapshot` must return the same object until the address changes, so the
  // parsed values are kept by the ids and the search string they came from.
  const cache = React.useRef<{
    key: string;
    multipleKey: string;
    search: string;
    values: FilterValues;
  } | null>(null);

  const getSnapshot = React.useCallback((): FilterValues => {
    const search = window.location.search;
    const cached = cache.current;
    if (
      cached &&
      cached.key === key &&
      cached.multipleKey === multipleKey &&
      cached.search === search
    ) {
      return cached.values;
    }
    const values = readFilterParams(new URLSearchParams(search), key.split("\u0000"), {
      multiple: multipleKey ? multipleKey.split("\u0000") : [],
    });
    cache.current = { key, multipleKey, search, values };
    return values;
  }, [key, multipleKey]);

  const values = React.useSyncExternalStore(subscribeToAddress, getSnapshot, getServerSnapshot);

  const update = React.useCallback(
    (next: FilterValues) => {
      const url = new URL(window.location.href);
      // A comma is legal in a query, and `?status=running,paused` reads better in an address
      // bar than `running%2Cpaused`. Both decode to the same value.
      url.search = writeFilterParams(url.searchParams, next, key.split("\u0000"))
        .toString()
        .replace(/%2C/gi, ",");
      window.history.replaceState(window.history.state, "", url);
      writeListeners.forEach((listener) => listener());
    },
    [key],
  );

  return [values, update];
}

/** Whether a media query matches, kept current; `false` on the server. */
function useMediaQuery(query: string) {
  // A DOM without `matchMedia` (jsdom, some embedded webviews) is treated as not matching, the
  // pointer layout, rather than throwing during render.
  const subscribe = React.useCallback(
    (onChange: () => void) => {
      if (typeof window.matchMedia !== "function") return () => {};
      const list = window.matchMedia(query);
      list.addEventListener?.("change", onChange);
      return () => list.removeEventListener?.("change", onChange);
    },
    [query],
  );
  return React.useSyncExternalStore(
    subscribe,
    () => typeof window.matchMedia === "function" && window.matchMedia(query).matches,
    () => false,
  );
}

/** `value`, once it has stopped changing for `SETTLE_MS`: what a live region should say. */
function useSettled(value: string) {
  const [settled, setSettled] = React.useState(value);
  React.useEffect(() => {
    if (value === settled) return;
    const timer = setTimeout(() => setSettled(value), SETTLE_MS);
    return () => clearTimeout(timer);
  }, [value, settled]);
  return settled;
}

const prefersReducedMotion = () =>
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const labelOf = (filter: FilterDefinition, value: string) =>
  filter.options.find((option) => option.value === value)?.label ?? value;

const shortOf = (filter: FilterDefinition, value: string) => {
  const option = filter.options.find((candidate) => candidate.value === value);
  return option?.short ?? option?.label ?? value;
};

/** Values in the filter's own order, whatever order they were picked in; unknown ones last. */
function ordered(filter: FilterDefinition, values: readonly string[]) {
  const known = filter.options.map((option) => option.value).filter((v) => values.includes(v));
  const unknown = values.filter((v, i) => !known.includes(v) && values.indexOf(v) === i);
  return [...known, ...unknown];
}

/** "A, B" while it is short; "AMR +2" once it is not. */
function summarize(filter: FilterDefinition, values: readonly string[]) {
  const shorts = values.map((value) => shortOf(filter, value));
  const joined = shorts.join(", ");
  return shorts.length <= 2 || joined.length <= 10 ? joined : `${shorts[0]} +${shorts.length - 1}`;
}

/**
 * The accessible name of something that shows a filter's summary: the words on screen first, so
 * speech input can say what it sees (WCAG 2.5.3), then every value in full when the summary
 * shortened them. "Site Monterrey DC-2", "Zone A, B: A · Inbound, B · Picking".
 */
function nameOf(filter: FilterDefinition, values: readonly string[]) {
  const shown = summarize(filter, values);
  const full = values.map((value) => labelOf(filter, value)).join(", ");
  return full === shown ? `${filter.label} ${shown}` : `${filter.label} ${shown}: ${full}`;
}

/** Any-word match over an item's value and keywords: "zone b", "fail", "fork". */
function matchWords(value: string, search: string, keywords?: string[]) {
  const haystack = `${value} ${(keywords ?? []).join(" ")}`.toLowerCase();
  return search
    .toLowerCase()
    .split(/\s+/)
    .every((word) => haystack.includes(word))
    ? 1
    : 0;
}

/** One applied filter, as the row draws it. */
interface Token {
  filter: FilterDefinition;
  /** The applied values, in the filter's order. */
  values: string[];
  /** The accessible name: what the token shows, then every value in full if it shortened them. */
  name: string;
}

/** The pieces of the row that take a tab stop, by id. */
const LEAD = "lead";
const MORE = "more";
const CLEAR = "clear";
const suggestionStop = (id: string) => `suggestion:${id}`;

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

const searchField =
  "h-9 w-full min-w-0 border-b bg-transparent px-3 text-xs/relaxed outline-hidden placeholder:text-muted-foreground";

/** The words a value list draws, passed down from the bar's props. */
interface StepWords {
  searchLabel: (filter: string) => string;
  optionsLabel: (filter: string) => string;
  noMatchesLabel: string;
  matchCountLabel: (count: number) => string;
  backLabel: string;
  clearFilterLabel: (filter: string) => string;
  pickOneLabel: string;
  pickAnyLabel: string;
}

/** A filter's options as command items: each says whether it is applied. */
function ValueItems({
  filter,
  selected,
  onPick,
}: {
  filter: FilterDefinition;
  selected: readonly string[];
  onPick: (filter: FilterDefinition, value: string) => void;
}) {
  return filter.options.map((option) => {
    const checked = selected.includes(option.value);
    return (
      <CommandItem
        key={option.value}
        value={`${filter.id}:${option.value}`}
        keywords={[filter.label, option.label]}
        data-checked={checked}
        aria-checked={checked}
        onSelect={() => onPick(filter, option.value)}
      >
        <span className="min-w-0 flex-1 truncate">{option.label}</span>
      </CommandItem>
    );
  });
}

/** One filter's values, searchable, with a way back (in a menu) and a way to clear it. */
function ValueStep({
  filter,
  selected,
  onPick,
  onClear,
  onBack,
  autoFocus = true,
  words,
}: {
  filter: FilterDefinition;
  selected: readonly string[];
  onPick: (filter: FilterDefinition, value: string) => void;
  onClear: () => void;
  onBack?: () => void;
  /** Off where focusing the field would raise a phone's keyboard over the list. */
  autoFocus?: boolean;
  words: StepWords;
}) {
  const [search, setSearch] = React.useState("");
  return (
    <CommandPrimitive
      data-slot="filter-params-values"
      className="flex flex-col"
      label={words.searchLabel(filter.label)}
      filter={matchWords}
      loop
      onKeyDown={(event) => {
        // Backspace in an empty search steps back out, as it would delete a level of a path.
        if (onBack && event.key === "Backspace" && search === "") {
          event.preventDefault();
          onBack();
        }
      }}
    >
      <div className="flex items-center gap-1 border-b px-1.5 py-1">
        {onBack ? (
          <Button variant="ghost" size="xs" onClick={onBack} className="-ml-0.5">
            <ChevronLeftIcon data-icon="inline-start" />
            {/* Named from its content, so the filter's name on screen is part of it. */}
            <span className="sr-only">{words.backLabel}: </span>
            {filter.label}
          </Button>
        ) : (
          <span className="px-1.5 text-xs font-medium">{filter.label}</span>
        )}
        <span className="ml-auto px-1.5 text-[0.6875rem] text-muted-foreground">
          {filter.multiple ? words.pickAnyLabel : words.pickOneLabel}
        </span>
      </div>
      <CommandPrimitive.Input
        autoFocus={autoFocus}
        value={search}
        onValueChange={setSearch}
        placeholder={`${words.searchLabel(filter.label)}…`}
        className={searchField}
      />
      <MatchStatus noMatchesLabel={words.noMatchesLabel} matchCountLabel={words.matchCountLabel} />
      <CommandList className="max-h-64 p-1" label={words.optionsLabel(filter.label)}>
        <CommandEmpty aria-hidden>{words.noMatchesLabel}</CommandEmpty>
        <CommandGroup className="p-0">
          <ValueItems filter={filter} selected={selected} onPick={onPick} />
        </CommandGroup>
      </CommandList>
      {selected.length > 0 && (
        <div className="border-t p-1">
          <Button
            variant="ghost"
            size="xs"
            className="w-full justify-start text-muted-foreground"
            onClick={onClear}
          >
            {words.clearFilterLabel(filter.label)}
          </Button>
        </div>
      )}
    </CommandPrimitive>
  );
}

/**
 * The Filter menu's first level: the filters, each with what it holds now. Typing skips the level
 * and lists every filter's matching values at once.
 */
function FilterMenu({
  filters,
  selectedOf,
  onPick,
  onStep,
  filterByLabel,
  placeholder,
  anyLabel,
  noMatchesLabel,
  matchCountLabel,
}: {
  filters: FilterDefinition[];
  selectedOf: (filter: FilterDefinition) => string[];
  onPick: (filter: FilterDefinition, value: string) => void;
  onStep: (id: string) => void;
  filterByLabel: string;
  placeholder: string;
  anyLabel: string;
  noMatchesLabel: string;
  matchCountLabel: (count: number) => string;
}) {
  const [query, setQuery] = React.useState("");
  return (
    <CommandPrimitive
      data-slot="filter-params-menu"
      className="flex flex-col"
      label={filterByLabel}
      filter={matchWords}
      loop
    >
      <CommandPrimitive.Input
        autoFocus
        value={query}
        onValueChange={setQuery}
        placeholder={placeholder}
        className={searchField}
      />
      {query && <MatchStatus noMatchesLabel={noMatchesLabel} matchCountLabel={matchCountLabel} />}
      <CommandList className="max-h-72 p-1" label={filterByLabel}>
        <CommandEmpty aria-hidden>{noMatchesLabel}</CommandEmpty>
        {query ? (
          filters.map((filter) => (
            <CommandGroup key={filter.id} heading={filter.label}>
              <ValueItems filter={filter} selected={selectedOf(filter)} onPick={onPick} />
            </CommandGroup>
          ))
        ) : (
          <CommandGroup className="p-0">
            {filters.map((filter) => {
              const picked = selectedOf(filter);
              return (
                <CommandItem
                  key={filter.id}
                  value={`filter:${filter.id}`}
                  keywords={[filter.label]}
                  aria-label={
                    picked.length ? nameOf(filter, picked) : `${filter.label} ${anyLabel}`
                  }
                  onSelect={() => onStep(filter.id)}
                  // The item's own check mark means "applied"; a filter row leads somewhere instead.
                  className="[&>svg:last-child]:hidden"
                >
                  <span className="flex-1">{filter.label}</span>{" "}
                  <span
                    className={cn(
                      "max-w-28 truncate",
                      picked.length ? "font-medium" : "text-muted-foreground",
                    )}
                  >
                    {picked.length ? summarize(filter, picked) : anyLabel}
                  </span>
                  <ChevronRightIcon aria-hidden className="text-muted-foreground" />
                </CommandItem>
              );
            })}
          </CommandGroup>
        )}
      </CommandList>
    </CommandPrimitive>
  );
}

/**
 * The hidden tokens as an APG listbox: Up and Down move, Delete or Backspace removes the focused
 * one and focus stays in the list, Enter edits it. Escape belongs to the overlay around it.
 */
function OverflowList({
  tokens,
  label,
  removeLabel,
  editHint,
  onRemove,
  onEdit,
}: {
  tokens: Token[];
  label: string;
  removeLabel: (filter: string) => string;
  editHint: string;
  onRemove: (token: Token) => void;
  onEdit: (token: Token) => void;
}) {
  const list = React.useRef<HTMLUListElement>(null);
  const [active, setActive] = React.useState(tokens[0]?.filter.id ?? "");
  const pending = React.useRef<string | null>(null);
  // Focus belongs in the list until it leaves for somewhere real (Escape, Tab, a click). A
  // removed option drops focus with no destination, so that does not count as leaving.
  const holds = React.useRef(false);
  const current = tokens.some((token) => token.filter.id === active)
    ? active
    : (tokens[0]?.filter.id ?? "");
  const hintId = React.useId();

  // Mounting (the overlay opening, or coming back from editing one) puts focus on the list.
  React.useEffect(() => {
    list.current?.querySelector<HTMLElement>('[role="option"][tabindex="0"]')?.focus();
  }, []);

  React.useLayoutEffect(() => {
    const root = list.current;
    if (!root) return;
    const want = pending.current;
    pending.current = null;
    if (!want && (!holds.current || root.contains(document.activeElement))) return;
    // The neighbour may have moved out to the row (removing one frees room): take the current.
    const target =
      (want && root.querySelector<HTMLElement>(`[data-key="${CSS.escape(want)}"]`)) ||
      root.querySelector<HTMLElement>('[role="option"][tabindex="0"]') ||
      root.querySelector<HTMLElement>('[role="option"]');
    target?.focus();
  });

  const remove = (token: Token) => {
    const i = tokens.indexOf(token);
    const next = tokens.slice(i + 1).find((t) => !t.filter.readonly) ?? tokens[i - 1];
    if (next) {
      pending.current = next.filter.id;
      setActive(next.filter.id);
    }
    onRemove(token);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLUListElement>) => {
    const key = (event.target as HTMLElement).closest<HTMLElement>("[data-key]")?.dataset.key;
    const i = tokens.findIndex((token) => token.filter.id === key);
    const token = tokens[i];
    if (!token) return;
    const move = (j: number) => {
      event.preventDefault();
      const next = tokens[Math.max(0, Math.min(tokens.length - 1, j))]!;
      setActive(next.filter.id);
      list.current
        ?.querySelector<HTMLElement>(`[data-key="${CSS.escape(next.filter.id)}"]`)
        ?.focus();
    };
    if (event.key === "ArrowDown") move(i + 1);
    else if (event.key === "ArrowUp") move(i - 1);
    else if (event.key === "Home") move(0);
    else if (event.key === "End") move(tokens.length - 1);
    else if ((event.key === "Delete" || event.key === "Backspace") && !token.filter.readonly) {
      event.preventDefault();
      remove(token);
    } else if ((event.key === "Enter" || event.key === " ") && !token.filter.readonly) {
      event.preventDefault();
      onEdit(token);
    }
  };

  return (
    <>
      <ul
        ref={list}
        role="listbox"
        aria-label={label}
        data-slot="filter-params-overflow"
        className="m-0 flex list-none flex-col gap-0.5 p-0"
        onKeyDown={onKeyDown}
        onFocus={() => {
          holds.current = true;
        }}
        onBlur={(event) => {
          const to = event.relatedTarget as Node | null;
          if (to && !event.currentTarget.contains(to)) holds.current = false;
        }}
      >
        {tokens.map((token) => {
          const id = token.filter.id;
          return (
            <li
              key={id}
              role="option"
              aria-selected={id === current}
              aria-describedby={token.filter.readonly ? undefined : hintId}
              aria-keyshortcuts={token.filter.readonly ? undefined : "Delete Backspace"}
              aria-label={token.name}
              data-key={id}
              tabIndex={id === current ? 0 : -1}
              onFocus={() => setActive(id)}
              onClick={() => !token.filter.readonly && onEdit(token)}
              className={cn(
                "flex min-h-8 items-center gap-2 rounded-md pr-1 pl-2 text-xs outline-none focus:bg-muted focus-visible:focus-ring focus-visible:ring-inset in-data-[slot=drawer-content]:min-h-11 in-data-[slot=drawer-content]:text-sm",
                !token.filter.readonly && "cursor-pointer hover:bg-muted",
              )}
            >
              <span className="flex min-w-0 flex-1 items-center gap-1.5 truncate">
                <TokenLabel token={token} />
              </span>
              {!token.filter.readonly && (
                // A pointer target only: Delete does the same from the keyboard, and a control
                // inside an option would be a second, nested one (axe nested-interactive).
                <span
                  aria-hidden="true"
                  title={removeLabel(token.filter.label)}
                  data-slot="filter-params-overflow-remove"
                  className={removeButton}
                  onClick={(event) => {
                    event.stopPropagation();
                    remove(token);
                  }}
                >
                  <XIcon aria-hidden className="size-3" />
                </span>
              )}
            </li>
          );
        })}
      </ul>
      <span id={hintId} className="sr-only">
        {editHint}
      </span>
    </>
  );
}

const removeButton =
  "relative grid size-5 flex-none cursor-pointer place-items-center rounded-full text-muted-foreground transition-[background-color,color,scale] duration-150 ease-out outline-none before:absolute before:-inset-1 hover:bg-muted hover:text-foreground active:scale-96 in-data-[slot=drawer-content]:size-8";

/** "Zone  A, B": the filter's name, muted, then what it holds. */
function TokenLabel({ token }: { token: Token }) {
  return (
    <>
      <span className="text-muted-foreground">{token.filter.label}</span>{" "}
      <span className="truncate font-medium">{summarize(token.filter, token.values)}</span>
    </>
  );
}

const tokenFrame =
  "relative inline-flex h-7 max-w-full flex-none items-center rounded-full border bg-background text-xs/relaxed whitespace-nowrap transition-colors duration-150 ease-out";

const quietPill =
  "inline-flex h-7 flex-none cursor-pointer items-center rounded-full text-xs whitespace-nowrap outline-none focus-visible:focus-ring";

/**
 * A filter bar: one token per applied filter on a single row that never wraps. The Filter button
 * opens a menu of the filters and then of a filter's values, and typing in it finds any value at
 * once. Each token opens an editor of its own filter's values. Tokens that do not fit, or past
 * five, collapse into a "+n" chip whose list (a drawer on a phone) edits or removes each in place.
 * The row is an APG toolbar: arrows move between its parts, Delete or Backspace removes the
 * focused token. Controlled with `values` and `onValuesChange` — pair it with `useFilterParams`
 * to keep the state in the URL — or left to itself with `defaultValues`.
 */
function FilterParamsBar({
  className,
  filters,
  values: valuesProp,
  defaultValues,
  onValuesChange,
  resultSummary,
  "aria-label": ariaLabel = "Filters",
  addLabel = "Filter",
  filterByLabel = "Filter by",
  searchPlaceholder,
  searchLabel = (filter) => `Search ${filter} options`,
  optionsLabel = (filter) => `${filter} options`,
  noMatchesLabel = "No matches.",
  matchCountLabel = (count) => `${count} ${count === 1 ? "option" : "options"}`,
  applyLabel = "Apply",
  removeLabel = (filter) => `Remove ${filter} filter`,
  fixedLabel = (filter) => `Why ${filter} is fixed`,
  filterSetLabel = (filter, option) => `${filter} filter set to ${option}.`,
  filterRemovedLabel = (filter) => `${filter} filter removed.`,
  editLabel = (filter) => `Edit ${filter} filter`,
  editHint = "Enter edits it. Delete removes it.",
  touchHint = "Tap one to edit it.",
  moreLabel = (count) => `${count} more ${count === 1 ? "filter" : "filters"}`,
  hiddenLabel = "Hidden filters",
  removeAllLabel = (count) => `Remove these ${count}`,
  clearLabel = "Clear",
  clearedLabel = "All filters cleared.",
  backLabel = "Back to all filters",
  clearFilterLabel = (filter) => `Clear ${filter}`,
  anyLabel = "Any",
  pickOneLabel = "Pick one",
  pickAnyLabel = "Pick any",
  ref,
  onKeyDown: onKeyDownProp,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  /** The filters the reader can add: each has an `id` (its URL parameter), a `label` and `options`. */
  filters: FilterDefinition[];
  /**
   * The applied values by filter id, to control the bar: a string for a filter that holds one
   * value, a list for a `multiple` one. Pair it with `onValuesChange`.
   */
  values?: FilterValues;
  /** The applied values a bar that is not controlled starts with. */
  defaultValues?: FilterValues;
  /**
   * Runs with the new values whenever the reader adds, changes or removes a filter. A filter that
   * holds one value comes as a string, a `multiple` one as a list in its options' order; a
   * removed filter is `undefined`.
   */
  onValuesChange?: (values: FilterValues) => void;
  /**
   * What the filtered list holds now, such as "12 of 20 robots". The bar announces it politely
   * once it stops changing, so a reader who removes a filter hears what that did. Nothing is
   * drawn; show the count on the page yourself.
   */
  resultSummary?: string;
  /**
   * The accessible name of the row, an APG toolbar.
   * @default "Filters"
   */
  "aria-label"?: string;
  /** The label of the button that opens the Filter menu. */
  addLabel?: string;
  /** The accessible name of the Filter menu's search and of its list of filters. */
  filterByLabel?: string;
  /**
   * The placeholder of the Filter menu's search. Defaults to `filterByLabel` and the first three
   * filters' labels: "Filter by status, zone, battery…".
   */
  searchPlaceholder?: string;
  /** The accessible name of a filter's value search, from the filter's label. */
  searchLabel?: (filter: string) => string;
  /** The accessible name of a filter's list of values, from the filter's label. */
  optionsLabel?: (filter: string) => string;
  /** What the status region says when no option matches the text typed. */
  noMatchesLabel?: string;
  /** What the status region says when some options match, from how many. */
  matchCountLabel?: (count: number) => string;
  /** The `sr-only` word ahead of a suggestion's text: the button applies that filter. */
  applyLabel?: string;
  /** The accessible name of a token's remove button, from the filter's label. */
  removeLabel?: (filter: string) => string;
  /** The accessible name of the button of a fixed token that shows its note, from the filter's label. */
  fixedLabel?: (filter: string) => string;
  /**
   * What the bar announces after a filter is set, from the filter's label and its values' labels,
   * joined with commas.
   */
  filterSetLabel?: (filter: string, option: string) => string;
  /** What the bar announces after a filter is removed, from the filter's label. */
  filterRemovedLabel?: (filter: string) => string;
  /** The accessible name of a token's editor, from the filter's label. */
  editLabel?: (filter: string) => string;
  /** How a token, or a row of the "+n" list, is used from the keyboard, read as its description. */
  editHint?: string;
  /** What the "+n" drawer says on a phone, where there is no keyboard to mention. */
  touchHint?: string;
  /** The accessible name of the "+n" chip and the title of its list, from how many it holds. */
  moreLabel?: (count: number) => string;
  /** The accessible name of the list of hidden filters behind "+n". */
  hiddenLabel?: string;
  /** The button under the "+n" list that removes every filter in it, from how many. */
  removeAllLabel?: (count: number) => string;
  /** The button at the end of the row that removes every filter that can be removed. */
  clearLabel?: string;
  /** What the bar announces after Clear. */
  clearedLabel?: string;
  /** The accessible name of the button that steps back from a filter's values to the filters. */
  backLabel?: string;
  /** The button under a filter's values that removes it, from the filter's label. */
  clearFilterLabel?: (filter: string) => string;
  /** What the Filter menu shows beside a filter that holds nothing. */
  anyLabel?: string;
  /** The hint beside a filter's values when it holds one. */
  pickOneLabel?: string;
  /** The hint beside a filter's values when it holds several (`multiple`). */
  pickAnyLabel?: string;
}) {
  const [valuesState, setValuesState] = React.useState<FilterValues>(defaultValues ?? {});
  const values = valuesProp ?? valuesState;
  const editable = filters.filter((filter) => !filter.readonly);
  const selectedOf = (filter: FilterDefinition) =>
    ordered(filter, filterValueList(values[filter.id]));

  const tokens: Token[] = filters.flatMap((filter) => {
    const selected = selectedOf(filter);
    if (!selected.length) return [];
    return [{ filter, values: selected, name: nameOf(filter, selected) }];
  });
  const suggestions = filters.filter(
    (filter) => filter.suggestion && !filter.readonly && !selectedOf(filter).length,
  );
  const removable = tokens.filter((token) => !token.filter.readonly);

  const rowRef = React.useRef<HTMLDivElement>(null);
  const rulerRef = React.useRef<HTMLDivElement>(null);
  const [fitted, setFitted] = React.useState({ tokens: MAX_TOKENS, suggestions: Infinity });
  const shown = tokens.slice(0, Math.min(fitted.tokens, MAX_TOKENS));
  const hidden = tokens.slice(shown.length);
  const shownSuggestions = hidden.length ? [] : suggestions.slice(0, fitted.suggestions);

  const [menuOpen, setMenuOpen] = React.useState(false);
  const [menuStep, setMenuStep] = React.useState<string | null>(null);
  const [editing, setEditing] = React.useState<string | null>(null);
  // A token that moves behind "+n" takes its editor with it; it does not reopen on return.
  const editingShown = shown.some((token) => token.filter.id === editing);
  if (editing && !editingShown) setEditing(null);
  const [moreOpen, setMoreOpen] = React.useState(false);
  const [moreStep, setMoreStep] = React.useState<string | null>(null);
  // A menu opens at its first level, whichever way it last closed.
  const openMenu = (open: boolean) => {
    setMenuOpen(open);
    if (!open) setMenuStep(null);
  };
  const [announcement, setAnnouncement] = React.useState("");
  const [active, setActive] = React.useState(LEAD);
  const pendingFocus = React.useRef<string | null>(null);
  const positions = React.useRef(new Map<string, number>());
  const painted = React.useRef(false);
  const hadHidden = React.useRef(false);
  const hintId = React.useId();
  const noteId = React.useId();
  const narrow = useMediaQuery(NARROW_QUERY);

  const placeholder =
    searchPlaceholder ??
    `${filterByLabel} ${editable
      .slice(0, 3)
      .map((filter) => filter.label.toLocaleLowerCase())
      .join(", ")}…`;

  // The row's tab stops, in order. One of them holds the tab stop at a time (roving tabindex).
  const stops = [
    ...(editable.length ? [LEAD] : []),
    ...shown
      .filter((token) => !token.filter.readonly || token.filter.note)
      .map((token) => token.filter.id),
    ...(hidden.length ? [MORE] : []),
    ...shownSuggestions.map((filter) => suggestionStop(filter.id)),
    ...(removable.length ? [CLEAR] : []),
  ];
  const current = stops.includes(active) ? active : stops[0];
  const roving = (id: string) => ({
    tabIndex: id === current ? 0 : -1,
    "data-roving": id,
    onFocus: () => setActive(id),
  });

  const commit = (next: FilterValues, message: string) => {
    if (valuesProp === undefined) setValuesState(next);
    onValuesChange?.(next);
    setAnnouncement(message);
  };

  /** Set one filter's values, emitted in its own shape: a list if `multiple`, else a string. */
  const setList = (filter: FilterDefinition, list: string[]) => {
    const sorted = ordered(filter, list);
    const value = filter.multiple ? (sorted.length ? sorted : undefined) : sorted[0];
    commit(
      { ...values, [filter.id]: value },
      sorted.length
        ? filterSetLabel(filter.label, sorted.map((v) => labelOf(filter, v)).join(", "))
        : filterRemovedLabel(filter.label),
    );
  };

  /** What picking an option leaves: a `multiple` filter toggles it, a single one takes it or clears. */
  const picked = (filter: FilterDefinition, value: string) => {
    const current = selectedOf(filter);
    const has = current.includes(value);
    if (filter.multiple) return has ? current.filter((v) => v !== value) : [...current, value];
    return has ? [] : [value];
  };
  const pick = (filter: FilterDefinition, value: string) => {
    const next = picked(filter, value);
    setList(filter, next);
    return next;
  };

  /** Remove a token; focus goes to its neighbour in the row, or to Filter when none is left. */
  const remove = (token: Token) => {
    const i = tokens.indexOf(token);
    const neighbour = tokens[i + 1] ?? tokens[i - 1];
    pendingFocus.current = neighbour ? neighbour.filter.id : LEAD;
    setList(token.filter, []);
  };

  /** How many tokens, and then suggestions, fit beside Filter, "+n" and Clear. */
  const fit = React.useCallback(() => {
    const row = rowRef.current;
    const ruler = rulerRef.current;
    if (!row || !ruler) return { tokens: MAX_TOKENS, suggestions: Infinity };
    const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
    const width = (selector: string) =>
      [...ruler.querySelectorAll<HTMLElement>(`[data-measure="${selector}"]`)].map(
        (element) => element.offsetWidth,
      );
    const lead = row.querySelector<HTMLElement>(`[data-roving="${LEAD}"]`);
    const widths = width("token");
    const [more = 0] = width("more");
    const [clear = 0] = width("clear");
    let room = row.clientWidth - (lead ? lead.offsetWidth + gap : 0);
    if (ruler.querySelector('[data-measure="clear"]')) room -= clear + gap;
    const all = widths.reduce((sum, w) => sum + w + gap, 0);
    if (all <= room && widths.length <= MAX_TOKENS) {
      let left = room - all;
      let n = 0;
      for (const w of width("suggestion")) {
        if (w + gap > left) break;
        left -= w + gap;
        n++;
      }
      return { tokens: widths.length, suggestions: n };
    }
    room -= more + gap;
    let used = 0;
    let n = 0;
    for (const w of widths) {
      if (n === MAX_TOKENS || used + w + gap > room) break;
      used += w + gap;
      n++;
    }
    return { tokens: n, suggestions: 0 };
  }, []);

  const refit = React.useCallback(() => {
    const next = fit();
    setFitted((prev) =>
      prev.tokens === next.tokens && prev.suggestions === next.suggestions ? prev : next,
    );
  }, [fit]);

  const signature = tokens.map((token) => token.name).join("|");
  // What decides where every part of the row sits. A render that changes none of it (focus moving
  // between tokens, an overlay opening) records positions but starts no animation.
  const layout = [
    signature,
    fitted.tokens,
    fitted.suggestions,
    shownSuggestions.length,
    removable.length,
  ].join("#");
  const animatedLayout = React.useRef(layout);

  // Fit first; only a settled layout records positions and animates, so a slide starts from what
  // was last painted, never from an intermediate pass.
  React.useLayoutEffect(() => {
    const next = fit();
    if (next.tokens !== fitted.tokens || next.suggestions !== fitted.suggestions) {
      setFitted(next);
      return;
    }
    const row = rowRef.current;
    if (!row) return;
    const reduce = prefersReducedMotion();
    const moved = animatedLayout.current !== layout;
    animatedLayout.current = layout;
    const seen = new Map<string, number>();
    for (const element of row.querySelectorAll<HTMLElement>("[data-flip]")) {
      const key = element.dataset.flip!;
      const now = element.offsetLeft;
      seen.set(key, now);
      if (!painted.current || !moved || typeof element.animate !== "function") continue;
      // An interrupted slide hands its current offset to the next one, so nothing jumps. An
      // entrance is never cut short: it is the token arriving, not the row moving.
      let carried = 0;
      const running = element
        .getAnimations()
        .filter((animation) => animation.id === "filter-params-slide");
      if (running.length) {
        carried = new DOMMatrixReadOnly(getComputedStyle(element).transform).m41;
        running.forEach((animation) => animation.cancel());
      }
      const before = positions.current.get(key);
      if (before === undefined) {
        element.animate(
          reduce
            ? [{ opacity: 0 }, { opacity: 1 }]
            : [
                { opacity: 0, transform: "scale(0.95)" },
                { opacity: 1, transform: "none" },
              ],
          { duration: reduce ? 150 : 180, easing: EASE_OUT, id: "filter-params-enter" },
        );
      } else if (!reduce) {
        const delta = before + carried - now;
        if (Math.abs(delta) > 0.5) {
          element.animate([{ transform: `translateX(${delta}px)` }, { transform: "none" }], {
            duration: 220,
            easing: EASE_OUT,
            id: "filter-params-slide",
          });
        }
      }
    }
    positions.current = seen;
    painted.current = true;

    // The "+n" overlay unmounts with its last token, and focus inside it would fall to <body>.
    if (
      !pendingFocus.current &&
      hadHidden.current &&
      !hidden.length &&
      document.activeElement === document.body
    ) {
      pendingFocus.current = tokens.at(-1)?.filter.id ?? LEAD;
    }
    hadHidden.current = hidden.length > 0;

    if (pendingFocus.current) {
      const want = pendingFocus.current;
      pendingFocus.current = null;
      const target =
        row.querySelector<HTMLElement>(`[data-roving="${CSS.escape(want)}"]`) ??
        row.querySelector<HTMLElement>(`[data-roving="${MORE}"]`) ??
        row.querySelector<HTMLElement>(`[data-roving="${LEAD}"]`) ??
        row.querySelector<HTMLElement>("[data-roving]");
      target?.focus();
    }
  }, [fit, fitted, hidden.length, tokens, layout]);

  React.useEffect(() => {
    const row = rowRef.current;
    if (!row || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(refit);
    observer.observe(row);
    // A web font landing changes every token's width without resizing the row.
    const fonts = typeof document !== "undefined" ? document.fonts : undefined;
    fonts?.addEventListener?.("loadingdone", refit);
    return () => {
      observer.disconnect();
      fonts?.removeEventListener?.("loadingdone", refit);
    };
  }, [refit, signature]);

  // The row needs its own element; a caller's `ref` gets it too.
  const setRowRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      rowRef.current = node;
      if (typeof ref === "function") return ref(node);
      if (ref) ref.current = node;
    },
    [ref],
  );

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    // The caller's handler runs first, and a key it prevented is not the toolbar's.
    onKeyDownProp?.(event);
    if (event.defaultPrevented) return;
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    const target = event.target as HTMLElement;
    // Keys pressed in an overlay reach here through React's tree; they are the overlay's.
    if (!rowRef.current?.contains(target) || rulerRef.current?.contains(target)) return;
    if (event.key === "Delete" || event.key === "Backspace") {
      const token = removable.find((t) => t.filter.id === target.dataset.token);
      if (!token) return;
      event.preventDefault();
      remove(token);
      return;
    }
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    const row = rowRef.current;
    const all = [...row.querySelectorAll<HTMLElement>("[data-roving]")].filter(
      (element) => !rulerRef.current?.contains(element),
    );
    const i = all.indexOf(target.closest<HTMLElement>("[data-roving]")!);
    if (i < 0) return;
    event.preventDefault();
    const last = all.length - 1;
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? last
          : event.key === "ArrowRight"
            ? Math.min(i + 1, last)
            : Math.max(i - 1, 0);
    all[next]!.focus();
  };

  // Whatever closes an overlay, focus goes back to its trigger, unless the row has already put
  // it somewhere (the token it edited was removed, and its neighbour took focus).
  const keepPlacedFocus = (event: Event) => {
    if (rowRef.current?.contains(document.activeElement)) event.preventDefault();
  };

  const words: StepWords = {
    searchLabel,
    optionsLabel,
    noMatchesLabel,
    matchCountLabel,
    backLabel,
    clearFilterLabel,
    pickOneLabel,
    pickAnyLabel,
  };

  /** A token: the body is the tab stop and opens its editor; the × is a pointer target. */
  const renderToken = (token: Token, live: boolean) => {
    const { filter } = token;
    if (filter.readonly) {
      return (
        <span
          data-slot="filter-params-pill"
          data-readonly=""
          data-flip={live ? filter.id : undefined}
          className={cn(tokenFrame, "gap-1.5 px-2.5")}
        >
          <TokenLabel token={token} />
          {filter.note && (
            <HoverCard openDelay={150} closeDelay={100}>
              <HoverCardTrigger asChild>
                <button
                  type="button"
                  aria-label={fixedLabel(filter.label)}
                  aria-describedby={live ? `${noteId}-${filter.id}` : undefined}
                  className="-mr-1 grid size-5 place-items-center rounded-full text-muted-foreground outline-none hover:text-foreground focus-visible:focus-ring"
                  {...(live ? roving(filter.id) : { tabIndex: -1 })}
                >
                  <InfoIcon aria-hidden className="size-3.5" />
                </button>
              </HoverCardTrigger>
              <HoverCardContent align="start" className="w-64">
                {filter.note}
              </HoverCardContent>
              {/* The card is a portal that exists only while open, so the button is described
                  by a copy that is always there. Hidden, not sr-only: aria-describedby still
                  reads it, and a link inside the note takes no invisible tab stop. */}
              {live && (
                <span id={`${noteId}-${filter.id}`} hidden>
                  {filter.note}
                </span>
              )}
            </HoverCard>
          )}
        </span>
      );
    }
    const body = (
      <button
        type="button"
        data-slot="filter-params-token-body"
        data-token={live ? filter.id : undefined}
        aria-label={token.name}
        aria-describedby={live ? hintId : undefined}
        aria-keyshortcuts="Delete Backspace"
        className="inline-flex h-full min-w-0 cursor-pointer items-center gap-1.5 rounded-l-full pr-0.5 pl-2.5 outline-none"
        {...(live ? roving(filter.id) : { tabIndex: -1 })}
      >
        <TokenLabel token={token} />
      </button>
    );
    return (
      <span
        data-slot="filter-params-pill"
        data-flip={live ? filter.id : undefined}
        className={cn(
          tokenFrame,
          "has-focus-visible:border-transparent has-focus-visible:focus-ring has-data-open:bg-muted has-[[data-slot=filter-params-token-body]:hover]:bg-muted/60",
        )}
      >
        {live ? (
          <Popover
            open={editing === filter.id && editingShown}
            onOpenChange={(open) => setEditing(open ? filter.id : null)}
          >
            <PopoverTrigger asChild>{body}</PopoverTrigger>
            <PopoverContent
              align="start"
              aria-label={editLabel(filter.label)}
              className="w-60 gap-0 overflow-hidden p-0"
              onCloseAutoFocus={keepPlacedFocus}
            >
              <ValueStep
                filter={filter}
                selected={token.values}
                words={words}
                onPick={(f, value) => {
                  const next = picked(f, value);
                  // Unpicking its last value removes the token, and the editor with it.
                  if (!next.length) remove(token);
                  else setList(f, next);
                  if (!next.length || !f.multiple) setEditing(null);
                }}
                onClear={() => {
                  remove(token);
                  setEditing(null);
                }}
              />
            </PopoverContent>
          </Popover>
        ) : (
          body
        )}
        <button
          type="button"
          tabIndex={-1}
          aria-label={removeLabel(filter.label)}
          className={cn(removeButton, "mr-0.75")}
          onClick={() => remove(token)}
        >
          <XIcon aria-hidden className="size-3" />
        </button>
      </span>
    );
  };

  const renderSuggestion = (filter: FilterDefinition, live: boolean) => (
    <button
      key={filter.id}
      type="button"
      data-slot="filter-params-suggestion"
      data-flip={live ? suggestionStop(filter.id) : undefined}
      onClick={() => {
        pendingFocus.current = filter.id;
        setList(filter, [filter.suggestion!]);
      }}
      className={cn(
        tokenFrame,
        "cursor-pointer gap-1 border-dashed px-2.5 text-muted-foreground outline-none hover:border-solid hover:text-foreground focus-visible:focus-ring",
      )}
      {...(live ? roving(suggestionStop(filter.id)) : { tabIndex: -1 })}
    >
      <span className="sr-only">{applyLabel}</span> {filter.label}{" "}
      <span className="font-medium">{labelOf(filter, filter.suggestion!)}</span>
    </button>
  );

  const moreChip = (
    <button
      type="button"
      data-slot="filter-params-more"
      data-flip={MORE}
      aria-label={moreLabel(hidden.length)}
      className={cn(
        quietPill,
        "bg-muted px-2.5 font-medium tabular-nums transition-[background-color,scale] duration-150 ease-out hover:bg-accent active:scale-96 data-open:bg-accent data-open:text-accent-foreground",
      )}
      {...roving(MORE)}
    >
      {/* With nothing beside it, "+9" says too little: it names what it holds. */}
      {shown.length ? `+${hidden.length}` : moreLabel(hidden.length)}
    </button>
  );

  const moreStepFilter = hidden.find((token) => token.filter.id === moreStep)?.filter;
  const moreBody = moreStepFilter ? (
    <ValueStep
      filter={moreStepFilter}
      selected={selectedOf(moreStepFilter)}
      words={words}
      autoFocus={!narrow}
      onBack={() => setMoreStep(null)}
      onPick={(f, value) => {
        const next = pick(f, value);
        if (!next.length || !f.multiple) setMoreStep(null);
      }}
      onClear={() => {
        setList(moreStepFilter, []);
        setMoreStep(null);
      }}
    />
  ) : (
    <OverflowList
      tokens={hidden}
      label={hiddenLabel}
      removeLabel={removeLabel}
      editHint={editHint}
      onRemove={(token) => setList(token.filter, [])}
      onEdit={(token) => setMoreStep(token.filter.id)}
    />
  );
  const hiddenRemovable = hidden.filter((token) => !token.filter.readonly);
  const moreFooter = !moreStepFilter && hiddenRemovable.length > 0 && (
    <Button
      variant="ghost"
      size="sm"
      className="justify-start text-muted-foreground"
      onClick={() =>
        commit(
          {
            ...values,
            ...Object.fromEntries(hiddenRemovable.map((token) => [token.filter.id, undefined])),
          },
          hiddenRemovable.map((token) => filterRemovedLabel(token.filter.label)).join(" "),
        )
      }
    >
      {removeAllLabel(hiddenRemovable.length)}
    </Button>
  );
  const onMoreOpenChange = (open: boolean) => {
    setMoreOpen(open);
    if (!open) setMoreStep(null);
  };

  const hiddenSaid = useSettled(hidden.length ? moreLabel(hidden.length) : "");
  const resultsSaid = useSettled(resultSummary ?? "");

  return (
    <div
      ref={setRowRef}
      role="toolbar"
      aria-label={ariaLabel}
      data-slot="filter-params-bar"
      className={cn(
        "relative flex min-w-0 flex-nowrap items-center gap-1.5 *:flex-none",
        className,
      )}
      onKeyDown={onKeyDown}
      {...props}
    >
      {editable.length > 0 && (
        <Popover open={menuOpen} onOpenChange={openMenu}>
          <PopoverTrigger asChild>
            <Button variant="outline" className="h-7 rounded-full pr-3 pl-2.5" {...roving(LEAD)}>
              <ListFilterIcon data-icon="inline-start" />
              {addLabel}
            </Button>
          </PopoverTrigger>
          <PopoverContent
            align="start"
            aria-label={addLabel}
            className="w-[min(18rem,calc(100vw-2rem))] gap-0 overflow-hidden p-0"
            onCloseAutoFocus={keepPlacedFocus}
          >
            {menuStep && editable.some((filter) => filter.id === menuStep) ? (
              <ValueStep
                filter={editable.find((filter) => filter.id === menuStep)!}
                selected={selectedOf(editable.find((filter) => filter.id === menuStep)!)}
                words={words}
                onBack={() => setMenuStep(null)}
                onPick={(f, value) => {
                  pick(f, value);
                  if (!f.multiple) openMenu(false);
                }}
                onClear={() => {
                  setList(
                    editable.find((filter) => filter.id === menuStep)!,
                    [],
                  );
                }}
              />
            ) : (
              <FilterMenu
                filters={editable}
                selectedOf={selectedOf}
                onStep={setMenuStep}
                onPick={(f, value) => {
                  pick(f, value);
                  if (!f.multiple) openMenu(false);
                }}
                filterByLabel={filterByLabel}
                placeholder={placeholder}
                anyLabel={anyLabel}
                noMatchesLabel={noMatchesLabel}
                matchCountLabel={matchCountLabel}
              />
            )}
          </PopoverContent>
        </Popover>
      )}

      {shown.map((token) => (
        <React.Fragment key={token.filter.id}>{renderToken(token, true)}</React.Fragment>
      ))}

      {hidden.length > 0 &&
        (narrow ? (
          <Drawer open={moreOpen} onOpenChange={onMoreOpenChange}>
            <DrawerTrigger asChild>{moreChip}</DrawerTrigger>
            <DrawerContent>
              <DrawerHeader>
                <DrawerTitle>{moreLabel(hidden.length)}</DrawerTitle>
                <DrawerDescription>{touchHint}</DrawerDescription>
              </DrawerHeader>
              <div className="flex flex-col gap-3 px-4 pb-6">
                {moreBody}
                {moreFooter}
              </div>
            </DrawerContent>
          </Drawer>
        ) : (
          <Popover open={moreOpen} onOpenChange={onMoreOpenChange}>
            <PopoverTrigger asChild>{moreChip}</PopoverTrigger>
            <PopoverContent
              align="start"
              aria-label={moreLabel(hidden.length)}
              className={cn("w-72 gap-1.5", moreStepFilter ? "overflow-hidden p-0" : "p-1.5")}
              onCloseAutoFocus={keepPlacedFocus}
            >
              {!moreStepFilter && (
                <p className="px-2 pt-1 text-xs text-muted-foreground">{editHint}</p>
              )}
              {moreBody}
              {moreFooter}
            </PopoverContent>
          </Popover>
        ))}

      {shownSuggestions.map((filter) => renderSuggestion(filter, true))}

      {removable.length > 0 && (
        <button
          type="button"
          data-slot="filter-params-clear"
          data-flip={CLEAR}
          className={cn(
            quietPill,
            "ml-auto px-2 text-muted-foreground transition-colors duration-150 ease-out hover:text-foreground",
          )}
          onClick={() => {
            pendingFocus.current = LEAD;
            commit(
              {
                ...values,
                ...Object.fromEntries(removable.map((token) => [token.filter.id, undefined])),
              },
              clearedLabel,
            );
          }}
          {...roving(CLEAR)}
        >
          {clearLabel}
        </button>
      )}

      {/* The ruler: every token at its natural width, never seen, never focused, so the count
          of what fits comes from widths that do not depend on what is shown and never oscillates. */}
      <div
        ref={rulerRef}
        aria-hidden="true"
        inert
        data-slot="filter-params-ruler"
        className="pointer-events-none invisible absolute top-0 left-0 flex size-0 gap-1.5 overflow-hidden *:flex-none"
      >
        {tokens.map((token) => (
          <span key={token.filter.id} data-measure="token" className="inline-flex">
            {renderToken(token, false)}
          </span>
        ))}
        <span data-measure="more" className={cn(quietPill, "px-2.5 font-medium tabular-nums")}>
          +{tokens.length}
        </span>
        {suggestions.map((filter) => (
          <span key={filter.id} data-measure="suggestion" className="inline-flex">
            {renderSuggestion(filter, false)}
          </span>
        ))}
        {removable.length > 0 && (
          <span data-measure="clear" className={cn(quietPill, "px-2")}>
            {clearLabel}
          </span>
        )}
      </div>

      <span id={hintId} className="sr-only">
        {editHint}
      </span>
      <span role="status" className="sr-only">
        {announcement}
      </span>
      <span role="status" className="sr-only">
        {hiddenSaid}
      </span>
      <span role="status" className="sr-only">
        {resultsSaid}
      </span>
    </div>
  );
}

export { FilterParamsBar, useFilterParams };
export type { FilterDefinition, FilterOption, FilterParamsOptions, FilterValues };
