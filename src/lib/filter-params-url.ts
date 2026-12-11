/**
 * The URL half of `useFilterParams`, as pure functions on `URLSearchParams`.
 *
 * They never read `window`, `location` or `history`, so they run in a router's
 * loader or action, on the server and in tests, and they are the whole of what
 * a routed app needs to keep a `FilterParamsBar` in its own search params. The
 * module has no `"use client"` boundary on purpose: a server module may import it.
 */

/**
 * The applied filters, by id. A missing id, an empty string or an empty list is
 * no constraint. A filter that holds one value is a string; a filter declared
 * `multiple` holds a list of values, in its options' order.
 */
type FilterValues = Record<string, string | string[] | undefined>;

/** How a list is written in one URL parameter: `?status=running,paused`. */
const LIST_SEPARATOR = ",";

/** Which ids hold a list of values rather than one. */
interface FilterParamsOptions {
  /**
   * The ids of filters that hold several values. Each is read as a list split on
   * commas (`?status=running,paused` is `["running", "paused"]`), so a value of
   * such a filter must not contain a comma. Every other id is read as one string,
   * commas included, as before.
   */
  multiple?: readonly string[];
}

/**
 * The value of each id in `ids`, read from `searchParams`. An id that is absent
 * or empty (`?status=`) is `undefined`, which is no constraint. A parameter
 * repeated in the URL reads as its first value. An id named in `multiple` reads
 * as a list of the comma-separated values in its parameter. Parameters not in
 * `ids` are not read. Accepts any object with `get`, so a router's read-only
 * search params work as they are.
 */
function readFilterParams(
  searchParams: Pick<URLSearchParams, "get">,
  ids: readonly string[],
  options: FilterParamsOptions = {},
): FilterValues {
  const multiple = new Set(options.multiple);
  return Object.fromEntries(
    ids.map((id) => {
      const raw = searchParams.get(id) || undefined;
      if (!raw || !multiple.has(id)) return [id, raw];
      const list = raw.split(LIST_SEPARATOR).filter(Boolean);
      return [id, list.length ? list : undefined];
    }),
  );
}

/**
 * A copy of `searchParams` with each id in `ids` set to its entry in `values`,
 * or removed when that entry is missing, empty or an empty list. A list is
 * written comma-separated in one parameter (`["running", "paused"]` is
 * `status=running%2Cpaused`, which reads back the same as `status=running,paused`).
 * Parameters not in `ids`, and their order, are untouched; an id already in the
 * query keeps its place and a new one is appended, in `ids` order. A repeated id
 * collapses to one value. `searchParams` itself is not changed, so the result can
 * go straight into a router's `setSearchParams` or `URLSearchParams#toString`.
 */
function writeFilterParams(
  searchParams: URLSearchParams | string,
  values: FilterValues,
  ids: readonly string[],
): URLSearchParams {
  const next = new URLSearchParams(searchParams);
  for (const id of ids) {
    const value = values[id];
    const written = Array.isArray(value) ? value.filter(Boolean).join(LIST_SEPARATOR) : value;
    if (written) next.set(id, written);
    else next.delete(id);
  }
  return next;
}

/** A filter's value as a list, whichever shape it was given in: `"a"` is `["a"]`. */
function filterValueList(value: string | readonly string[] | undefined): string[] {
  if (value === undefined || value === "") return [];
  return typeof value === "string" ? [value] : value.filter(Boolean);
}

export { filterValueList, readFilterParams, writeFilterParams };
export type { FilterParamsOptions, FilterValues };
