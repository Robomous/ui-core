/**
 * FilterBar's values, and the URL half of `useFilterBarParams`, as pure functions on
 * `URLSearchParams`.
 *
 * They never read `window`, `location` or `history`, so they run in a router's loader or action,
 * on the server and in tests, and they are the whole of what a routed app needs to keep a
 * `FilterBar` in its own search params. The module has no `"use client"` boundary on purpose: a
 * server module may import it.
 *
 * The query string a filter owns is its `id`:
 *
 * - options: one parameter per chosen value, `?status=paid&status=overdue`;
 * - date range: a preset's value, `?date=7d`, or two ISO dates around `..`,
 *   `?date=2026-12-01..2026-12-11`, either side left empty for an open end (`2026-12-01..`);
 * - number range: the same with numbers, `?amount=5000..20000`, `?amount=..5000`.
 *
 * A value that does not parse is no constraint, so a hand-edited link never breaks the page.
 */

/**
 * A date range: a preset's `value`, or a custom range of ISO dates (`yyyy-mm-dd`), either end
 * optional. A preset and dates are never set together.
 */
interface FilterBarDateRange {
  /** The `value` of one of the filter's `presets`. */
  preset?: string;
  /** The first day, inclusive, as `yyyy-mm-dd`. */
  from?: string;
  /** The last day, inclusive, as `yyyy-mm-dd`. */
  to?: string;
}

/** A number range, either end optional and both inclusive. */
interface FilterBarNumberRange {
  min?: number;
  max?: number;
}

/**
 * The value of one filter: the chosen option values of an `options` filter, a `FilterBarDateRange`
 * or a `FilterBarNumberRange`.
 */
type FilterBarValue = string[] | FilterBarDateRange | FilterBarNumberRange;

/** The applied filters, by filter id. A missing id is no constraint. */
type FilterBarValues = Record<string, FilterBarValue | undefined>;

/** What the URL helpers need to know of a filter: the parameter it owns and how to read it. */
interface FilterBarParam {
  id: string;
  type: "options" | "date-range" | "number-range";
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function isoDate(text: string): string | undefined {
  if (!ISO_DATE.test(text)) return undefined;
  const [year, month, day] = text.split("-").map(Number) as [number, number, number];
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCMonth() === month - 1 && date.getUTCDate() === day ? text : undefined;
}

function finite(text: string): number | undefined {
  if (text.trim() === "") return undefined;
  const value = Number(text);
  return Number.isFinite(value) ? value : undefined;
}

function readOne(param: FilterBarParam, raw: string[]): FilterBarValue | undefined {
  if (param.type === "options") {
    const values = [...new Set(raw.filter(Boolean))];
    return values.length ? values : undefined;
  }
  const text = raw[0];
  if (!text) return undefined;
  const [start = "", end, extra] = text.split("..");
  if (param.type === "date-range") {
    if (end === undefined) return { preset: start };
    if (extra !== undefined) return undefined;
    const range: FilterBarDateRange = {};
    const from = isoDate(start);
    const to = isoDate(end);
    if (from) range.from = from;
    if (to) range.to = to;
    return range.from || range.to ? range : undefined;
  }
  if (end === undefined || extra !== undefined) return undefined;
  const range: FilterBarNumberRange = {};
  const min = finite(start);
  const max = finite(end);
  if (min !== undefined) range.min = min;
  if (max !== undefined) range.max = max;
  return range.min !== undefined || range.max !== undefined ? range : undefined;
}

function writeOne(param: FilterBarParam, value: FilterBarValue | undefined): string[] {
  if (value === undefined) return [];
  if (param.type === "options") return Array.isArray(value) ? value.filter(Boolean) : [];
  if (Array.isArray(value)) return [];
  if (param.type === "date-range") {
    const range = value as FilterBarDateRange;
    if (range.preset) return [range.preset];
    if (!range.from && !range.to) return [];
    return [`${range.from ?? ""}..${range.to ?? ""}`];
  }
  const range = value as FilterBarNumberRange;
  if (range.min === undefined && range.max === undefined) return [];
  return [`${range.min ?? ""}..${range.max ?? ""}`];
}

/**
 * The value of each filter in `filters`, read from `searchParams`. A filter that is absent, empty
 * or does not parse is left out, which is no constraint. Parameters no filter owns are not read.
 * Accepts any object with `getAll`, so a router's read-only search params work as they are.
 */
function readFilterBarParams(
  searchParams: Pick<URLSearchParams, "getAll">,
  filters: readonly FilterBarParam[],
): FilterBarValues {
  const values: FilterBarValues = {};
  for (const filter of filters) {
    const value = readOne(filter, searchParams.getAll(filter.id));
    if (value !== undefined) values[filter.id] = value;
  }
  return values;
}

/**
 * A copy of `searchParams` with each filter's parameter set from `values`, or removed when that
 * filter has no value. Parameters no filter owns, and their order, are untouched; a filter already
 * in the query keeps its place and a new one is appended. `searchParams` itself is not changed, so
 * the result can go straight into a router's `setSearchParams` or `URLSearchParams#toString`.
 */
function writeFilterBarParams(
  searchParams: URLSearchParams | string,
  values: FilterBarValues,
  filters: readonly FilterBarParam[],
): URLSearchParams {
  const written = new Map(
    filters.map((filter) => [filter.id, writeOne(filter, values[filter.id])]),
  );
  const next = new URLSearchParams();
  const placed = new Set<string>();
  for (const [key, value] of new URLSearchParams(searchParams)) {
    const own = written.get(key);
    if (own === undefined) next.append(key, value);
    else if (!placed.has(key)) {
      // The first occurrence keeps its place and takes every chosen value with it.
      placed.add(key);
      for (const each of own) next.append(key, each);
    }
  }
  for (const [key, own] of written) {
    if (!placed.has(key)) for (const each of own) next.append(key, each);
  }
  return next;
}

/**
 * The days a date filter's value stands for: a preset's `range()`, or the custom range as it is.
 * Use it where the rows are filtered, so a preset means the same there as in the bar.
 */
function resolveFilterBarDateRange(
  filter: { presets?: readonly { value: string; range?: () => { from?: string; to?: string } }[] },
  value: FilterBarDateRange | undefined,
): { from?: string; to?: string } {
  if (!value) return {};
  if (value.preset) {
    return filter.presets?.find((preset) => preset.value === value.preset)?.range?.() ?? {};
  }
  return { from: value.from, to: value.to };
}

export { readFilterBarParams, resolveFilterBarDateRange, writeFilterBarParams };
export type {
  FilterBarDateRange,
  FilterBarNumberRange,
  FilterBarParam,
  FilterBarValue,
  FilterBarValues,
};
