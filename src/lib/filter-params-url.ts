/**
 * The URL half of `useFilterParams`, as pure functions on `URLSearchParams`.
 *
 * They never read `window`, `location` or `history`, so they run in a router's
 * loader or action, on the server and in tests, and they are the whole of what
 * a routed app needs to keep a `FilterParamsBar` in its own search params. The
 * module has no `"use client"` boundary on purpose: a server module may import it.
 */

/**
 * The applied filters, by id. A missing id is no constraint.
 *
 * @deprecated Since 0.7, with `FilterParamsBar`; removed in 0.8. Use `FilterBarValues` (MIGRATION-0.7.md).
 */
type FilterValues = Record<string, string | undefined>;

/**
 * The value of each id in `ids`, read from `searchParams`. An id that is absent
 * or empty (`?status=`) is `undefined`, which is no constraint. A parameter
 * repeated in the URL reads as its first value. Parameters not in `ids` are not
 * read. Accepts any object with `get`, so a router's read-only search params
 * work as they are.
 *
 * @deprecated Since 0.7, with `FilterParamsBar`; removed in 0.8. Use `readFilterBarParams` (MIGRATION-0.7.md).
 */
function readFilterParams(
  searchParams: Pick<URLSearchParams, "get">,
  ids: readonly string[],
): FilterValues {
  return Object.fromEntries(ids.map((id) => [id, searchParams.get(id) || undefined]));
}

/**
 * A copy of `searchParams` with each id in `ids` set to its entry in `values`,
 * or removed when that entry is missing or empty. Parameters not in `ids`, and
 * their order, are untouched; an id already in the query keeps its place and a
 * new one is appended, in `ids` order. A repeated id collapses to one value.
 * `searchParams` itself is not changed, so the result can go straight into a
 * router's `setSearchParams` or `URLSearchParams#toString`.
 *
 * @deprecated Since 0.7, with `FilterParamsBar`; removed in 0.8. Use `writeFilterBarParams` (MIGRATION-0.7.md).
 */
function writeFilterParams(
  searchParams: URLSearchParams | string,
  values: FilterValues,
  ids: readonly string[],
): URLSearchParams {
  const next = new URLSearchParams(searchParams);
  for (const id of ids) {
    const value = values[id];
    if (value) next.set(id, value);
    else next.delete(id);
  }
  return next;
}

export { readFilterParams, writeFilterParams };
export type { FilterValues };
