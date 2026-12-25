"use client";

import * as React from "react";
import { ChevronDownIcon, PlusIcon, XIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { replaceSearch, subscribeToAddress } from "../lib/address.js";
import {
  readFilterBarParams,
  resolveFilterBarDateRange,
  writeFilterBarParams,
  type FilterBarDateRange,
  type FilterBarNumberRange,
  type FilterBarParam,
  type FilterBarValue,
  type FilterBarValues,
} from "../lib/filter-bar-url.js";
import { Button } from "./button.js";
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from "./command.js";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "./dropdown-menu.js";
import { FieldError } from "./field.js";
import { Input } from "./input.js";
import { Label } from "./label.js";
import {
  NumberStepper,
  NumberStepperDecrement,
  NumberStepperIncrement,
  NumberStepperInput,
} from "./number-stepper.js";
import { Popover, PopoverAnchor, PopoverContent, PopoverTrigger } from "./popover.js";
import { RadioGroup, RadioGroupItem } from "./radio-group.js";
import { SearchInput } from "./search-input.js";
import { ToggleGroup, ToggleGroupItem } from "./toggle-group.js";

/* ── Definitions ─────────────────────────────────────────────────────────────────────────────── */

/** One choice of an `options` filter: the value in `values` (and the URL) and the words shown. */
interface FilterBarOption {
  value: string;
  label: string;
  /** A second, quieter line under the label: a person's role, a site's city. Searched too. */
  description?: string;
  /** How many rows this option would give, shown at the end of its row. The caller counts. */
  count?: number;
  /** An avatar, an icon or a status dot ahead of the label. Decorative: the label names it. */
  icon?: React.ReactNode;
  /** More words the option's search matches, beside its label. */
  keywords?: string[];
}

/** A named date range offered before the custom one: "Last 7 days". */
interface FilterBarDatePreset {
  /** What `values` (and the URL) hold while it is chosen: `{ preset: "7d" }`, `?date=7d`. */
  value: string;
  label: string;
  /**
   * The days it stands for today, as ISO dates. `resolveFilterBarDateRange` returns it, and
   * choosing the custom range starts from it.
   */
  range?: () => { from?: string; to?: string };
}

/** A quick number range offered above the minimum and maximum fields: "Under 5,000". */
interface FilterBarNumberPreset {
  label: string;
  min?: number;
  max?: number;
}

interface FilterBarFilterBase {
  /** The key of its value in `values`, and the URL parameter it owns. */
  id: string;
  /** Its name: the pill's text, the chip's first word, the editor's accessible name. */
  label: string;
  /** Drawn ahead of the label on the pill and in the More filters menu. Decorative. */
  icon?: React.ReactNode;
  /**
   * Shown as a pill before it holds a value. The others wait in the More filters menu and show
   * as a chip only once picked.
   */
  quick?: boolean;
}

/** A filter of one or several values from a list, in a checklist with a search. */
interface FilterBarOptionsFilter extends FilterBarFilterBase {
  type: "options";
  options: FilterBarOption[];
  /** One value at most: choosing closes the editor. Several by default. */
  multiple?: boolean;
}

/** A filter of a date range: presets, then a custom range of two native date fields. */
interface FilterBarDateRangeFilter extends FilterBarFilterBase {
  type: "date-range";
  presets?: FilterBarDatePreset[];
  /** The earliest day the custom range accepts, as `yyyy-mm-dd`. */
  min?: string;
  /** The latest day the custom range accepts, as `yyyy-mm-dd`. */
  max?: string;
}

/** A filter of a number range: quick ranges, then a minimum and a maximum. */
interface FilterBarNumberRangeFilter extends FilterBarFilterBase {
  type: "number-range";
  presets?: FilterBarNumberPreset[];
  /** The lowest number either field accepts. */
  min?: number;
  /** The highest number either field accepts. */
  max?: number;
  /** What the stepper buttons and the arrow keys add. */
  step?: number;
  /** What Page Up, Page Down and Shift with an arrow add. */
  largeStep?: number;
  /** How the fields and the chip write a number: a currency, a unit, no decimals. */
  format?: Intl.NumberFormatOptions;
}

/** A filter the bar offers: its `type` decides its editor and the shape of its value. */
type FilterBarFilter =
  FilterBarOptionsFilter | FilterBarDateRangeFilter | FilterBarNumberRangeFilter;

/* ── Values ──────────────────────────────────────────────────────────────────────────────────── */

function isRange(value: FilterBarValue | undefined): value is FilterBarDateRange {
  return value !== undefined && !Array.isArray(value);
}

function isActive(filter: FilterBarFilter, value: FilterBarValue | undefined): boolean {
  if (value === undefined) return false;
  if (filter.type === "options") return Array.isArray(value) && value.length > 0;
  if (Array.isArray(value)) return false;
  if (filter.type === "date-range") {
    const range = value as FilterBarDateRange;
    // A preset the filter does not define (a hand-edited link) is no constraint, as the resolver
    // reads it.
    if (range.preset) return filter.presets?.some((p) => p.value === range.preset) ?? false;
    return Boolean(range.from || range.to);
  }
  const range = value as FilterBarNumberRange;
  return range.min != null || range.max != null;
}

/** The value as it is stored: no empty array, no empty range, no `undefined` keys. */
function normalize(
  filter: FilterBarFilter,
  value: FilterBarValue | undefined,
): FilterBarValue | undefined {
  if (!isActive(filter, value)) return undefined;
  if (Array.isArray(value)) return value;
  return Object.fromEntries(
    Object.entries(value as object).filter(([, v]) => v != null && v !== ""),
  ) as FilterBarValue;
}

function formatIsoDate(iso: string, locale: string | undefined): string {
  const [year, month, day] = iso.split("-").map(Number) as [number, number, number];
  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

/** The words of a value: every one of them (`max` Infinity), or `max` and a "+n". */
function summarize(
  filter: FilterBarFilter,
  value: FilterBarValue | undefined,
  locale: string | undefined,
  max: number,
): string {
  if (!isActive(filter, value)) return "";
  if (filter.type === "options") {
    const labels = (value as string[]).map(
      (v) => filter.options.find((option) => option.value === v)?.label ?? v,
    );
    if (labels.length <= max) return labels.join(", ");
    return `${labels.slice(0, max).join(", ")} +${labels.length - max}`;
  }
  if (filter.type === "date-range") {
    const range = value as FilterBarDateRange;
    if (range.preset) {
      return filter.presets?.find((preset) => preset.value === range.preset)?.label ?? range.preset;
    }
    const from = range.from ? formatIsoDate(range.from, locale) : "";
    const to = range.to ? formatIsoDate(range.to, locale) : "";
    return from && to ? `${from} – ${to}` : from ? `${from} –` : `– ${to}`;
  }
  const range = value as FilterBarNumberRange;
  const number = new Intl.NumberFormat(locale, filter.format);
  const preset = filter.presets?.find((p) => p.min === range.min && p.max === range.max);
  if (preset) return preset.label;
  if (range.min != null && range.max != null) {
    return `${number.format(range.min)} – ${number.format(range.max)}`;
  }
  return range.min != null ? `≥ ${number.format(range.min)}` : `≤ ${number.format(range.max!)}`;
}

/* ── URL state ───────────────────────────────────────────────────────────────────────────────── */

interface FilterBarParamsState {
  values: FilterBarValues;
  query: string;
}

/** No filters: what the server renders and the first render of a hydrating client must match. */
const NO_PARAMS: FilterBarParamsState = { values: {}, query: "" };
const getServerSnapshot = () => NO_PARAMS;

/**
 * FilterBar's state kept in the URL, so a filtered list survives a refresh and can be linked. It
 * returns the props that make a `FilterBar` controlled by the address, to spread onto it:
 *
 * ```tsx
 * const params = useFilterBarParams(filters, { queryParam: "q" });
 * <FilterBar filters={filters} {...params} />
 * ```
 *
 * It reads and writes only the parameters its filters own (and `queryParam`, when given), so
 * clearing a filter never clears unrelated page state. History entries are replaced, not pushed.
 * The URL format is in `readFilterBarParams`. On the server, and in the first render of a client
 * that hydrates server markup, there are no filters; the address is read right after hydration.
 *
 * It writes `window.history` itself, which a router does not observe. In an app with a router,
 * keep the state in the router's search params with `readFilterBarParams` and
 * `writeFilterBarParams` instead.
 */
function useFilterBarParams(
  filters: readonly FilterBarParam[],
  options: {
    /** The parameter that keeps the search text, such as `"q"`. Without it the text is not kept. */
    queryParam?: string;
  } = {},
): {
  values: FilterBarValues;
  onValuesChange: (values: FilterBarValues) => void;
  query: string | undefined;
  onQueryChange: ((query: string) => void) | undefined;
} {
  const { queryParam } = options;
  const key = JSON.stringify([filters.map((f) => [f.id, f.type]), queryParam ?? null]);
  // `getSnapshot` must return the same object until the address changes, so the parsed state is
  // kept by the filters and the search string it came from.
  const cache = React.useRef<{ key: string; search: string; state: FilterBarParamsState } | null>(
    null,
  );
  const params = React.useMemo(
    () =>
      (JSON.parse(key) as [[string, FilterBarParam["type"]][], string | null])[0].map(
        ([id, type]) => ({ id, type }),
      ),
    [key],
  );

  const getSnapshot = React.useCallback((): FilterBarParamsState => {
    const search = window.location.search;
    const cached = cache.current;
    if (cached && cached.key === key && cached.search === search) return cached.state;
    const url = new URLSearchParams(search);
    const state = {
      values: readFilterBarParams(url, params),
      query: queryParam ? (url.get(queryParam) ?? "") : "",
    };
    cache.current = { key, search, state };
    return state;
  }, [key, params, queryParam]);

  const state = React.useSyncExternalStore(subscribeToAddress, getSnapshot, getServerSnapshot);

  const onValuesChange = React.useCallback(
    (next: FilterBarValues) => {
      replaceSearch(writeFilterBarParams(window.location.search, next, params));
    },
    [params],
  );

  const onQueryChange = React.useCallback(
    (next: string) => {
      if (!queryParam) return;
      const search = new URLSearchParams(window.location.search);
      if (next) search.set(queryParam, next);
      else search.delete(queryParam);
      replaceSearch(search);
    },
    [queryParam],
  );

  return {
    values: state.values,
    onValuesChange,
    query: queryParam ? state.query : undefined,
    onQueryChange: queryParam ? onQueryChange : undefined,
  };
}

/* ── Look ────────────────────────────────────────────────────────────────────────────────────── */

const EASE = "ease-[cubic-bezier(0.23,1,0.32,1)]";

/** A chip or a pill that appears after mount: 160ms in, transform and opacity only. */
const ENTER = {
  chip: `animate-in fade-in-0 zoom-in-94 animation-duration-160 ${EASE}`,
  pill: `animate-in fade-in-40 zoom-in-97 animation-duration-160 ${EASE}`,
};

/** The copy of a chip removed by the pointer, for its 140ms on the way out. */
const LEAVE = `pointer-events-none animate-out fade-out-0 zoom-out-94 fill-mode-forwards animation-duration-140 ${EASE}`;

/**
 * An applied filter: a tint of the selection blue under its ink. No border, so focus is the opaque
 * ring, drawn when its trigger has keyboard focus.
 */
const chipFrame =
  "inline-flex h-8 max-w-full items-center rounded-mark bg-selection/10 text-selection-ink transition-colors duration-150 hover:bg-selection/15 has-[[data-slot=filter-bar-trigger]:focus-visible]:focus-ring";

/** A quick filter with no value: an outlined pill, with the soft focus on its own border. */
const pillFrame =
  "inline-flex h-8 max-w-full items-center rounded-mark border border-border bg-background text-foreground shadow-xs transition-colors duration-150 hover:bg-muted dark:border-input dark:bg-input/30 dark:hover:bg-input/60 has-[[data-slot=filter-bar-trigger]:focus-visible]:border-ring-soft has-[[data-slot=filter-bar-trigger]:focus-visible]:focus-ring-soft";

const iconSlot = "flex shrink-0 text-muted-foreground [&_svg]:size-3.5";

function prefersReducedMotion() {
  return (
    typeof window.matchMedia !== "function" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** The face of a chip: the filter's name, a hairline, its values. The live chip and its exit copy. */
function ChipFace({ label, text, empty }: { label: string; text: string; empty: string }) {
  return (
    <>
      <span className="shrink-0">{label}</span>
      <span aria-hidden className="h-3.5 w-px shrink-0 bg-selection/30" />
      {/* A space the flex row does not draw, so the text reads as two words (label in name). */}{" "}
      <span className={cn("truncate", text ? "font-medium" : "italic")}>{text || empty}</span>
    </>
  );
}

/* ── Editors ─────────────────────────────────────────────────────────────────────────────────── */

interface EditorLabels {
  optionsSearchLabel: (filter: string) => string;
  noMatchesLabel: string;
  matchCountLabel?: (count: number) => string;
  selectedCountLabel: (count: number) => string;
  clearFilterLabel: string;
  anyDateLabel: string;
  customDateLabel: string;
  fromLabel: string;
  toLabel: string;
  dateOrderLabel: string;
  rangesLabel: string;
  minLabel: string;
  maxLabel: string;
  noLimitLabel: string;
  rangeOrderLabel: string;
  decrementLabel: (field: string) => string;
  incrementLabel: (field: string) => string;
}

interface EditorProps<F extends FilterBarFilter> {
  filter: F;
  value: FilterBarValue | undefined;
  onChange: (value: FilterBarValue | undefined) => void;
  onDone: () => void;
  labels: EditorLabels;
  locale: string | undefined;
}

/** A check drawn in an option: only a picture, because the option carries `aria-checked`. */
function OptionTick({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-3.5 shrink-0 items-center justify-center rounded-mark border",
        on
          ? "border-selection bg-selection text-selection-foreground"
          : "border-muted-foreground/80 dark:bg-input/30",
      )}
    >
      {on && (
        <svg viewBox="0 0 24 24" className="size-2.5" fill="none" stroke="currentColor">
          <path
            d="M20 6 9 17l-5-5"
            strokeWidth={3.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </span>
  );
}

function OptionsEditor({
  filter,
  value,
  onChange,
  onDone,
  labels,
}: EditorProps<FilterBarOptionsFilter>) {
  const multiple = filter.multiple !== false;
  const selected = Array.isArray(value) ? value : [];
  const toggle = (option: string) => {
    if (!multiple) {
      onChange(selected.includes(option) ? undefined : [option]);
      onDone();
      return;
    }
    const next = selected.includes(option)
      ? selected.filter((v) => v !== option)
      : filter.options.map((o) => o.value).filter((v) => v === option || selected.includes(v));
    onChange(next);
  };
  const searchLabel = labels.optionsSearchLabel(filter.label);
  return (
    <Command
      loop
      label={searchLabel}
      resultsLabel={labels.matchCountLabel}
      className="rounded-none bg-transparent p-0"
    >
      <CommandInput placeholder={`${searchLabel}…`} />
      <CommandList label={filter.label} className="max-h-64 p-1">
        <CommandEmpty>{labels.noMatchesLabel}</CommandEmpty>
        {filter.options.map((option) => {
          const on = selected.includes(option.value);
          return (
            <CommandItem
              key={option.value}
              // Keyed by the value, which is unique, not the label, which may repeat (two people of
              // one name); the search matches the label through the keywords.
              value={option.value}
              keywords={[option.label, option.description ?? "", ...(option.keywords ?? [])].filter(
                Boolean,
              )}
              aria-checked={on}
              data-checked={!multiple && on ? true : undefined}
              onSelect={() => toggle(option.value)}
            >
              {multiple && <OptionTick on={on} />}
              {option.icon !== undefined && (
                <span aria-hidden className="flex shrink-0 items-center">
                  {option.icon}
                </span>
              )}
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate">{option.label}</span>
                {option.description && (
                  <span className="truncate text-[0.6875rem] leading-tight text-muted-foreground">
                    {option.description}
                  </span>
                )}
              </span>
              {option.count !== undefined && (
                <span className="text-[0.6875rem] text-muted-foreground tabular-nums">
                  {option.count}
                </span>
              )}
            </CommandItem>
          );
        })}
      </CommandList>
      {multiple && (
        <div className="flex items-center justify-between gap-2 border-t px-2.5 py-1.5 text-[0.6875rem] text-muted-foreground">
          <span>{labels.selectedCountLabel(selected.length)}</span>
          <Button
            variant="ghost"
            size="sm"
            disabled={selected.length === 0}
            onClick={() => onChange(undefined)}
          >
            {labels.clearFilterLabel}
          </Button>
        </div>
      )}
    </Command>
  );
}

function DateRangeEditor({
  filter,
  value,
  onChange,
  labels,
}: EditorProps<FilterBarDateRangeFilter>) {
  const id = React.useId();
  const range = isRange(value) ? value : undefined;
  // Chosen with no dates yet, the custom range is still the choice: the fields stay open.
  const [custom, setCustom] = React.useState(() => Boolean(range && !range.preset));
  const choice = range?.preset ?? (custom || range?.from || range?.to ? "custom" : "any");
  const inverted = Boolean(range?.from && range.to && range.from > range.to);
  const errorId = `${id}-order`;
  return (
    <div className="flex flex-col gap-3 p-3">
      <RadioGroup
        aria-label={filter.label}
        value={choice}
        className="gap-2"
        onValueChange={(next: string) => {
          setCustom(next === "custom");
          if (next === "any") onChange(undefined);
          else if (next === "custom") onChange(resolveFilterBarDateRange(filter, range));
          else onChange({ preset: next });
        }}
      >
        {[
          { value: "any", label: labels.anyDateLabel },
          ...(filter.presets ?? []),
          { value: "custom", label: labels.customDateLabel },
        ].map((preset) => (
          <div key={preset.value} className="flex items-center gap-2">
            <RadioGroupItem value={preset.value} id={`${id}-${preset.value}`} />
            <Label htmlFor={`${id}-${preset.value}`} className="font-normal">
              {preset.label}
            </Label>
          </div>
        ))}
      </RadioGroup>
      {choice === "custom" && (
        <div className="grid grid-cols-2 gap-2 border-t pt-3">
          {(["from", "to"] as const).map((end) => (
            <div key={end} className="flex min-w-0 flex-col gap-1.5">
              <Label htmlFor={`${id}-${end}`}>
                {end === "from" ? labels.fromLabel : labels.toLabel}
              </Label>
              <Input
                id={`${id}-${end}`}
                type="date"
                min={filter.min}
                max={filter.max}
                value={range?.[end] ?? ""}
                aria-invalid={inverted || undefined}
                aria-describedby={inverted ? errorId : undefined}
                onChange={(event) =>
                  onChange({ from: range?.from, to: range?.to, [end]: event.target.value })
                }
              />
            </div>
          ))}
          {inverted && (
            <FieldError id={errorId} className="col-span-2">
              {labels.dateOrderLabel}
            </FieldError>
          )}
        </div>
      )}
    </div>
  );
}

function NumberRangeEditor({
  filter,
  value,
  onChange,
  labels,
  locale,
}: EditorProps<FilterBarNumberRangeFilter>) {
  const id = React.useId();
  const range = isRange(value) ? (value as FilterBarNumberRange) : undefined;
  const inverted = range?.min != null && range.max != null && range.min > range.max;
  const errorId = `${id}-order`;
  const presets = filter.presets ?? [];
  const chosen = presets.findIndex((p) => p.min === range?.min && p.max === range?.max);
  const set = (end: "min" | "max", next: number | null) =>
    onChange({ min: range?.min, max: range?.max, [end]: next ?? undefined });
  return (
    <div className="flex flex-col gap-3 p-3">
      {presets.length > 0 && (
        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          spacing={1}
          aria-label={labels.rangesLabel}
          className="flex-wrap"
          value={chosen >= 0 ? String(chosen) : ""}
          onValueChange={(next: string) => {
            const preset = next === "" ? undefined : presets[Number(next)];
            onChange(preset ? { min: preset.min, max: preset.max } : undefined);
          }}
        >
          {presets.map((preset, index) => (
            <ToggleGroupItem key={preset.label} value={String(index)}>
              {preset.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      )}
      <div className={cn("grid grid-cols-2 gap-2", presets.length > 0 && "border-t pt-3")}>
        {(["min", "max"] as const).map((end) => {
          const field = end === "min" ? labels.minLabel : labels.maxLabel;
          return (
            <div key={end} className="flex min-w-0 flex-col gap-1.5">
              <Label htmlFor={`${id}-${end}`}>{field}</Label>
              <NumberStepper
                id={`${id}-${end}`}
                value={range?.[end] ?? null}
                onValueChange={(next: number | null) => set(end, next)}
                min={filter.min}
                max={filter.max}
                step={filter.step ?? 1}
                largeStep={filter.largeStep ?? (filter.step ?? 1) * 10}
                format={filter.format}
                locale={locale}
                className="*:grow"
              >
                <NumberStepperDecrement aria-label={labels.decrementLabel(field)} />
                <NumberStepperInput
                  className="max-w-none flex-1"
                  placeholder={end === "max" ? labels.noLimitLabel : undefined}
                  aria-invalid={inverted || undefined}
                  aria-describedby={inverted ? errorId : undefined}
                />
                <NumberStepperIncrement aria-label={labels.incrementLabel(field)} />
              </NumberStepper>
            </div>
          );
        })}
        {inverted && (
          <FieldError id={errorId} className="col-span-2">
            {labels.rangeOrderLabel}
          </FieldError>
        )}
      </div>
    </div>
  );
}

const EDITOR_WIDTH: Record<FilterBarFilter["type"], string> = {
  options: "w-64",
  "date-range": "w-72",
  "number-range": "w-80",
};

function FilterEditor(props: EditorProps<FilterBarFilter>) {
  const { filter } = props;
  if (filter.type === "date-range") {
    return <DateRangeEditor {...(props as EditorProps<FilterBarDateRangeFilter>)} />;
  }
  if (filter.type === "number-range") {
    return <NumberRangeEditor {...(props as EditorProps<FilterBarNumberRangeFilter>)} />;
  }
  return <OptionsEditor {...(props as EditorProps<FilterBarOptionsFilter>)} />;
}

/* ── The result count ────────────────────────────────────────────────────────────────────────── */

/** How long the count must stay the same before it is spoken, in milliseconds. */
const COUNT_SETTLE_MS = 500;

/**
 * The count, and a polite live region that speaks it once it has settled. The region stays empty
 * until the count first changes, so arriving on the page does not speak.
 */
function ResultCount({ text }: { text: string }) {
  const [initial] = React.useState(text);
  const [spoken, setSpoken] = React.useState("");
  const touched = spoken !== "" || text !== initial;
  React.useEffect(() => {
    if (!touched || text === spoken) return;
    const timer = setTimeout(() => setSpoken(text), COUNT_SETTLE_MS);
    return () => clearTimeout(timer);
  }, [text, spoken, touched]);
  return (
    <>
      <span data-slot="filter-bar-count" className="text-muted-foreground tabular-nums">
        {text}
      </span>
      <span role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {spoken}
      </span>
    </>
  );
}

/* ── FilterBar ───────────────────────────────────────────────────────────────────────────────── */

/** The toolbar item that opens More filters, beside the filters' own ids (never empty). */
const ADD = "";

/**
 * A row of filters over a list: a search field, a pill per quick filter, and «+ Filter» for the
 * rest. A filter that holds a value turns, in place, into a tinted chip with its values and a
 * remove button, and pressing the chip reopens its editor anchored to it. Under the row, the
 * result count and Clear all. Three kinds of filter, set by `type`: `options` (a checklist with
 * search), `date-range` (presets and two native date fields) and `number-range` (quick ranges and
 * a minimum and a maximum).
 *
 * The pills and chips are one toolbar: one Tab stop, the arrows, Home and End move along it, and
 * Delete or Backspace removes the focused chip. The bar filters nothing itself: read `values` and
 * `query` and filter the rows, and pass `resultCount`. Controlled with `values` and
 * `onValuesChange` (`useFilterBarParams` keeps them in the URL), or left to itself with
 * `defaultValues`; the search text likewise with `query`, `defaultQuery` and `onQueryChange`.
 */
function FilterBar({
  className,
  filters,
  values: valuesProp,
  defaultValues,
  onValuesChange,
  query: queryProp,
  defaultQuery,
  onQueryChange,
  showSearch = true,
  resultCount,
  totalCount,
  locale,
  searchLabel = "Search",
  searchPlaceholder = "Search…",
  clearSearchLabel = "Clear search",
  filtersLabel = "Filters",
  addLabel = "Filter",
  moreFiltersLabel = "More filters",
  chipHint = "Enter edits the filter. Delete removes it.",
  removeLabel = (filter) => `Remove ${filter} filter`,
  emptyValueLabel = "Choose…",
  clearAllLabel = "Clear all",
  resultsLabel = (count, total) =>
    total === undefined
      ? `${count} ${count === 1 ? "result" : "results"}`
      : `${count} of ${total} results`,
  optionsSearchLabel = (filter) => `Search ${filter}`,
  noMatchesLabel = "No matches",
  matchCountLabel,
  selectedCountLabel = (count) => (count === 0 ? "Choose one or more" : `${count} selected`),
  clearFilterLabel = "Clear",
  anyDateLabel = "Any date",
  customDateLabel = "Custom range",
  fromLabel = "From",
  toLabel = "To",
  dateOrderLabel = "From is after To, so nothing will match.",
  rangesLabel = "Quick ranges",
  minLabel = "Minimum",
  maxLabel = "Maximum",
  noLimitLabel = "No limit",
  rangeOrderLabel = "The minimum is above the maximum, so nothing will match.",
  decrementLabel = (field) => `Decrease ${field}`,
  incrementLabel = (field) => `Increase ${field}`,
  ...props
}: Omit<React.ComponentProps<"div">, "children" | "defaultValue"> & {
  /** The filters the bar offers, in order: each has an `id`, a `label` and a `type`. */
  filters: FilterBarFilter[];
  /** The applied filters by id, to control the bar. Pair it with `onValuesChange`. */
  values?: FilterBarValues;
  /** The applied filters a bar that is not controlled starts with. */
  defaultValues?: FilterBarValues;
  /**
   * Runs with every applied filter whenever one is set, changed or removed. A filter with no value
   * is left out, never written as an empty array or range.
   */
  onValuesChange?: (values: FilterBarValues) => void;
  /** The search text, to control the field. Pair it with `onQueryChange`. */
  query?: string;
  /** The search text a field that is not controlled starts with. */
  defaultQuery?: string;
  /** Runs with the new search text on every change, including its clear button and Clear all. */
  onQueryChange?: (query: string) => void;
  /** Draws the search field ahead of the filters. On by default. */
  showSearch?: boolean;
  /** How many rows match. Shown, and announced once it settles, under the row. */
  resultCount?: number;
  /** How many rows there are in all, for «26 of 128 results». */
  totalCount?: number;
  /** The locale dates and numbers are written in. The runtime's by default. */
  locale?: string;
  /** The accessible name of the search field. */
  searchLabel?: string;
  /** The hint in the empty search field. */
  searchPlaceholder?: string;
  /** The accessible name of the search field's clear button. */
  clearSearchLabel?: string;
  /** The accessible name of the toolbar of pills and chips. */
  filtersLabel?: string;
  /** The text of the button that opens the filters that are not quick. */
  addLabel?: string;
  /** The heading of that menu. */
  moreFiltersLabel?: string;
  /** How a chip is used from the keyboard, read as the chip's description. */
  chipHint?: string;
  /** The accessible name of a chip's remove button, from the filter's label. */
  removeLabel?: (filter: string) => string;
  /** What a chip says before it holds a value. */
  emptyValueLabel?: string;
  /** The text of the button that removes every filter and the search text. */
  clearAllLabel?: string;
  /** The result count, from the matching rows and, when `totalCount` is set, all of them. */
  resultsLabel?: (count: number, total: number | undefined) => string;
  /** The accessible name (and, with an ellipsis, the placeholder) of an options search. */
  optionsSearchLabel?: (filter: string) => string;
  /** What an options list says when no option matches the search. */
  noMatchesLabel?: string;
  /** What an options list announces as the search narrows it, from how many options match. */
  matchCountLabel?: (count: number) => string;
  /** The footer of a checklist, from how many options are chosen. */
  selectedCountLabel?: (count: number) => string;
  /** The button in a checklist's footer that unchecks every option. */
  clearFilterLabel?: string;
  /** The first choice of a date filter: no constraint. */
  anyDateLabel?: string;
  /** The last choice of a date filter, which opens the two date fields. */
  customDateLabel?: string;
  /** The label of the first date field. */
  fromLabel?: string;
  /** The label of the second date field. */
  toLabel?: string;
  /** The error under the date fields when the first day is after the last. */
  dateOrderLabel?: string;
  /** The accessible name of a number filter's quick ranges. */
  rangesLabel?: string;
  /** The label of the minimum field. */
  minLabel?: string;
  /** The label of the maximum field. */
  maxLabel?: string;
  /** The hint in an empty maximum field. */
  noLimitLabel?: string;
  /** The error under the number fields when the minimum is above the maximum. */
  rangeOrderLabel?: string;
  /** The accessible name of a number field's minus button, from the field's label. */
  decrementLabel?: (field: string) => string;
  /** The accessible name of a number field's plus button, from the field's label. */
  incrementLabel?: (field: string) => string;
}) {
  const [valuesState, setValuesState] = React.useState<FilterBarValues>(defaultValues ?? {});
  const values = valuesProp ?? valuesState;
  const [queryState, setQueryState] = React.useState(defaultQuery ?? "");
  const query = queryProp ?? queryState;

  const [openId, setOpenId] = React.useState<string | null>(null);
  // Filters that are not quick, picked from the menu and showing as a chip before they hold a value.
  const [added, setAdded] = React.useState<string[]>([]);
  // Chips and pills playing their entrance, and copies of chips playing their exit.
  const [entering, setEntering] = React.useState<ReadonlySet<string>>(new Set());
  const [leaving, setLeaving] = React.useState<
    { id: string; index: number; label: string; text: string }[]
  >([]);
  const [rovingId, setRovingId] = React.useState<string | null>(null);

  const hintId = React.useId();
  const toolbarRef = React.useRef<HTMLDivElement>(null);
  const searchRef = React.useRef<HTMLInputElement>(null);
  const addRef = React.useRef<HTMLButtonElement>(null);
  const opening = React.useRef<string | null>(null);
  const pendingFocus = React.useRef<string[] | null>(null);

  const byId = new Map(filters.map((filter) => [filter.id, filter]));
  const active = (filter: FilterBarFilter) => isActive(filter, values[filter.id]);
  const quick = filters.filter((filter) => filter.quick);
  const others = filters.filter((filter) => !filter.quick);
  // A chip that is not quick stays while its editor is open, even once its last value is gone, so
  // the editor is not pulled from under the reader; closing it empty removes it.
  const extras = others.filter(
    (filter) => active(filter) || added.includes(filter.id) || openId === filter.id,
  );
  const items = [
    ...quick.map((filter) => filter.id),
    ...extras.map((filter) => filter.id),
    ...(others.length > 0 ? [ADD] : []),
  ];
  const tabStop = rovingId !== null && items.includes(rovingId) ? rovingId : items[0];
  const anyActive = filters.some(active) || query !== "";

  const commit = (next: FilterBarValues) => {
    if (valuesProp === undefined) setValuesState(next);
    onValuesChange?.(next);
  };

  const setFilter = (filter: FilterBarFilter, value: FilterBarValue | undefined) => {
    const stored = normalize(filter, value);
    const next = { ...values };
    if (stored === undefined) delete next[filter.id];
    else next[filter.id] = stored;
    // A quick filter that takes its first value turns into a chip in front of the reader.
    if (filter.quick && !active(filter) && stored !== undefined) enter([filter.id]);
    commit(next);
  };

  const setQuery = (next: string) => {
    if (queryProp === undefined) setQueryState(next);
    onQueryChange?.(next);
  };

  const enter = (ids: string[]) => {
    if (prefersReducedMotion()) return;
    setEntering((current) => new Set([...current, ...ids]));
  };

  const entered = (id: string) =>
    setEntering((current) => {
      if (!current.has(id)) return current;
      const next = new Set(current);
      next.delete(id);
      return next;
    });

  /** Copies of the chips of `ids` that go, kept for their exit where they stood. */
  const leave = (ids: string[]) => {
    if (prefersReducedMotion()) return;
    const copies = extras.flatMap((filter, index) =>
      ids.includes(filter.id)
        ? [
            {
              id: filter.id,
              index,
              label: filter.label,
              text: summarize(filter, values[filter.id], locale, 2),
            },
          ]
        : [],
    );
    if (copies.length) setLeaving((current) => [...current, ...copies]);
  };

  const left = (id: string) => setLeaving((current) => current.filter((copy) => copy.id !== id));

  // A copy whose exit never reports its end (no animation in this environment) still goes.
  React.useEffect(() => {
    if (leaving.length === 0) return;
    const timer = setTimeout(() => setLeaving([]), 300);
    return () => clearTimeout(timer);
  }, [leaving]);

  /**
   * Removes a filter. Focus stays on its pill when it is quick, or moves to the next item along
   * the row (then the previous, then «+ Filter») when its chip goes. From the keyboard nothing
   * animates, so Delete, Delete, Delete never waits on an exit.
   */
  const remove = (filter: FilterBarFilter, by: "keyboard" | "pointer") => {
    const index = items.indexOf(filter.id);
    pendingFocus.current = filter.quick
      ? [filter.id]
      : [items[index + 1], items[index - 1], ADD].filter((id): id is string => id !== undefined);
    if (by === "pointer") {
      if (filter.quick) enter([filter.id]);
      else leave([filter.id]);
    }
    setAdded((current) => current.filter((id) => id !== filter.id));
    if (active(filter)) setFilter(filter, undefined);
  };

  const clearAll = () => {
    enter(quick.filter(active).map((filter) => filter.id));
    leave(extras.map((filter) => filter.id));
    setAdded([]);
    commit({});
    setQuery("");
    if (searchRef.current) searchRef.current.focus();
    else pendingFocus.current = items.slice(0, 1);
  };

  const itemElement = (id: string) =>
    [...(toolbarRef.current?.querySelectorAll<HTMLElement>("[data-filter-bar-item]") ?? [])].find(
      (element) => element.dataset.filterBarItem === id,
    );

  // Focus asked for by a removal lands once the row it belongs to has rendered.
  React.useLayoutEffect(() => {
    const wanted = pendingFocus.current;
    if (!wanted) return;
    pendingFocus.current = null;
    for (const id of wanted) {
      const element = itemElement(id);
      if (element) {
        element.focus();
        return;
      }
    }
  });

  const focusItem = (id: string | undefined) => {
    if (id !== undefined) itemElement(id)?.focus();
  };

  const onToolbarKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.defaultPrevented || event.altKey || event.metaKey || event.ctrlKey) return;
    const target = event.target as HTMLElement;
    const id = target.dataset.filterBarItem;
    // Keys from an editor reach here through the React tree; only the row's own items count.
    if (id === undefined || !event.currentTarget.contains(target)) return;
    const filter = byId.get(id);
    if ((event.key === "Delete" || event.key === "Backspace") && filter) {
      if (!active(filter) && !added.includes(filter.id)) return;
      event.preventDefault();
      remove(filter, "keyboard");
      return;
    }
    const index = items.indexOf(id);
    // Right to left, the arrows follow the row as it is drawn.
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const forward = rtl ? "ArrowLeft" : "ArrowRight";
    const back = rtl ? "ArrowRight" : "ArrowLeft";
    const next =
      event.key === forward
        ? Math.min(index + 1, items.length - 1)
        : event.key === back
          ? Math.max(index - 1, 0)
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? items.length - 1
              : undefined;
    if (next === undefined) return;
    event.preventDefault();
    focusItem(items[next]);
  };

  const onToolbarFocus = (event: React.FocusEvent<HTMLDivElement>) => {
    const id = (event.target as HTMLElement).dataset.filterBarItem;
    if (id !== undefined && event.currentTarget.contains(event.target)) setRovingId(id);
  };

  const onOpenChange = (filter: FilterBarFilter) => (open: boolean) => {
    setOpenId(open ? filter.id : null);
    // A chip picked from the menu and closed with no value goes. Its editor's close hands focus
    // to «+ Filter» (below).
    if (!open && !filter.quick && !active(filter)) {
      setAdded((current) => current.filter((id) => id !== filter.id));
    }
  };

  const editorLabels: EditorLabels = {
    optionsSearchLabel,
    noMatchesLabel,
    matchCountLabel,
    selectedCountLabel,
    clearFilterLabel,
    anyDateLabel,
    customDateLabel,
    fromLabel,
    toLabel,
    dateOrderLabel,
    rangesLabel,
    minLabel,
    maxLabel,
    noLimitLabel,
    rangeOrderLabel,
    decrementLabel,
    incrementLabel,
  };

  const slot = (filter: FilterBarFilter) => {
    const value = values[filter.id];
    const on = isActive(filter, value);
    const chip = on || !filter.quick;
    const kind = chip ? "chip" : "pill";
    const shown = summarize(filter, value, locale, 2);
    const all = summarize(filter, value, locale, Infinity);
    // The name is what the chip shows (WCAG 2.5.3, label in name); values hidden behind "+n" are
    // read as its description, ahead of how to use it.
    const allId = `${hintId}-${filter.id}`;
    return (
      <Popover key={filter.id} open={openId === filter.id} onOpenChange={onOpenChange(filter)}>
        <PopoverAnchor asChild>
          <span
            data-slot={chip ? "filter-bar-chip" : "filter-bar-pill"}
            className={cn(chip ? chipFrame : pillFrame, entering.has(filter.id) && ENTER[kind])}
            onAnimationEnd={(event) => {
              if (event.target === event.currentTarget) entered(filter.id);
            }}
          >
            <PopoverTrigger asChild>
              <button
                type="button"
                data-slot="filter-bar-trigger"
                data-filter-bar-item={filter.id}
                tabIndex={tabStop === filter.id ? 0 : -1}
                aria-label={chip ? `${filter.label}: ${shown || emptyValueLabel}` : undefined}
                aria-describedby={
                  chip ? (all !== shown ? `${allId} ${hintId}` : hintId) : undefined
                }
                aria-keyshortcuts={chip ? "Delete Backspace" : undefined}
                className={cn(
                  "flex h-full min-w-0 items-center gap-2 text-xs whitespace-nowrap outline-none",
                  chip ? "rounded-s-mark ps-3 pe-1.5" : "rounded-mark px-3",
                )}
              >
                {chip ? (
                  <ChipFace label={filter.label} text={shown} empty={emptyValueLabel} />
                ) : (
                  <>
                    {filter.icon !== undefined && (
                      <span aria-hidden className={iconSlot}>
                        {filter.icon}
                      </span>
                    )}
                    {filter.label}
                    <ChevronDownIcon aria-hidden className="-me-1 size-3.5 text-muted-foreground" />
                  </>
                )}
              </button>
            </PopoverTrigger>
            {all !== shown && (
              <span id={allId} hidden>
                {all}
              </span>
            )}
            {chip && (
              // A pointer target: Delete and Backspace do the same from the keyboard, so it takes
              // no Tab stop of its own in the toolbar.
              <button
                type="button"
                data-slot="filter-bar-remove"
                tabIndex={-1}
                aria-label={removeLabel(filter.label)}
                onClick={() => remove(filter, "pointer")}
                className="me-1 flex size-6 shrink-0 items-center justify-center rounded-[max(0px,var(--radius-mark)-4px)] outline-none hover:bg-selection/15"
              >
                <XIcon aria-hidden className="size-3.5" />
              </button>
            )}
          </span>
        </PopoverAnchor>
        <PopoverContent
          data-slot="filter-bar-editor"
          align="start"
          // A pill that takes its first value turns into a chip under the open editor, and the
          // chip's entrance scales it; nothing in layout reports that, so the editor follows its
          // anchor every frame while open, and lands aligned once the chip has entered.
          updatePositionStrategy="always"
          aria-label={filter.label}
          className={cn("gap-0 overflow-hidden p-0", EDITOR_WIDTH[filter.type])}
          onCloseAutoFocus={(event) => {
            // The chip of a filter picked from the menu and left empty is gone: «+ Filter» takes
            // focus instead of the page.
            if (!filter.quick && !isActive(filter, values[filter.id])) {
              event.preventDefault();
              addRef.current?.focus();
            }
          }}
        >
          <FilterEditor
            filter={filter}
            value={value}
            onChange={(next) => setFilter(filter, next)}
            onDone={() => {
              setOpenId(null);
              // Closed by a choice rather than by Radix: a chip left empty goes, as on Escape, and
              // focus lands on the chip, or on «+ Filter» when the chip has gone.
              setAdded((current) => current.filter((id) => id !== filter.id));
              pendingFocus.current = [filter.id, ADD];
            }}
            labels={editorLabels}
            locale={locale}
          />
        </PopoverContent>
      </Popover>
    );
  };

  const row: React.ReactNode[] = extras.map(slot);
  for (const copy of [...leaving].sort((a, b) => a.index - b.index)) {
    if (extras.some((filter) => filter.id === copy.id)) continue;
    row.splice(
      Math.min(copy.index, row.length),
      0,
      <span
        key={`${copy.id}\u0000leaving`}
        inert
        aria-hidden
        data-slot="filter-bar-chip"
        className={cn(chipFrame, LEAVE)}
        onAnimationEnd={() => left(copy.id)}
      >
        <span className="flex items-center gap-2 ps-3 pe-1.5 text-xs whitespace-nowrap">
          <ChipFace label={copy.label} text={copy.text} empty={emptyValueLabel} />
        </span>
        <span className="me-1 size-6" />
      </span>,
    );
  }

  return (
    <div
      data-slot="filter-bar"
      className={cn("@container/filter-bar flex flex-col gap-2", className)}
      {...props}
    >
      <span id={hintId} hidden>
        {chipHint}
      </span>
      <div data-slot="filter-bar-row" className="flex flex-wrap items-center gap-2">
        {showSearch && (
          <div data-slot="filter-bar-search" className="w-full @md/filter-bar:w-64">
            <SearchInput
              ref={searchRef}
              value={query}
              onValueChange={setQuery}
              aria-label={searchLabel}
              placeholder={searchPlaceholder}
              clearLabel={clearSearchLabel}
              className="h-8 rounded-mark ps-1 shadow-xs"
            />
          </div>
        )}
        <div
          ref={toolbarRef}
          role="toolbar"
          aria-label={filtersLabel}
          data-slot="filter-bar-filters"
          onKeyDown={onToolbarKeyDown}
          onFocus={onToolbarFocus}
          className="flex min-w-0 flex-1 flex-wrap items-center gap-2"
        >
          {quick.map(slot)}
          {row}
          {others.length > 0 && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  ref={addRef}
                  type="button"
                  data-slot="filter-bar-add"
                  data-filter-bar-item={ADD}
                  tabIndex={tabStop === ADD ? 0 : -1}
                  className="inline-flex h-8 items-center gap-1.5 rounded-mark border border-dashed border-muted-foreground/50 px-3 text-xs text-muted-foreground transition-colors duration-150 outline-none hover:border-muted-foreground hover:text-foreground focus-visible:border-ring-soft focus-visible:focus-ring-soft aria-expanded:border-muted-foreground aria-expanded:text-foreground"
                >
                  <PlusIcon aria-hidden className="size-3.5" />
                  {addLabel}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="start"
                className="w-56"
                onCloseAutoFocus={(event) => {
                  // The editor of the filter just picked opens once the menu has handed focus
                  // back, so nothing pulls focus out of it.
                  const id = opening.current;
                  if (id === null) return;
                  event.preventDefault();
                  opening.current = null;
                  setOpenId(id);
                }}
              >
                <DropdownMenuLabel>{moreFiltersLabel}</DropdownMenuLabel>
                {others.map((filter) => {
                  const text = summarize(filter, values[filter.id], locale, 1);
                  return (
                    <DropdownMenuItem
                      key={filter.id}
                      onSelect={() => {
                        opening.current = filter.id;
                        if (!active(filter) && !added.includes(filter.id)) {
                          enter([filter.id]);
                          setAdded((current) => [...current, filter.id]);
                        }
                      }}
                    >
                      {filter.icon !== undefined && (
                        <span aria-hidden className={iconSlot}>
                          {filter.icon}
                        </span>
                      )}
                      <span className="flex-1">{filter.label}</span>
                      {/* A space between the two, for the item's accessible name. */}{" "}
                      {text && (
                        <span className="max-w-24 truncate text-muted-foreground">{text}</span>
                      )}
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
      <div data-slot="filter-bar-footer" className="flex items-center justify-end gap-3 text-xs">
        {resultCount !== undefined && <ResultCount text={resultsLabel(resultCount, totalCount)} />}
        <Button variant="ghost" size="sm" disabled={!anyActive} onClick={clearAll}>
          {clearAllLabel}
        </Button>
      </div>
    </div>
  );
}

export { FilterBar, useFilterBarParams };
export type {
  FilterBarDatePreset,
  FilterBarDateRange,
  FilterBarDateRangeFilter,
  FilterBarFilter,
  FilterBarNumberPreset,
  FilterBarNumberRange,
  FilterBarNumberRangeFilter,
  FilterBarOption,
  FilterBarOptionsFilter,
  FilterBarValue,
  FilterBarValues,
};
