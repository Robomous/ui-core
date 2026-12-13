/**
 * The address bar as an external store, for the hooks that keep filters in the URL
 * (`useFilterBarParams`, and the deprecated `useFilterParams`). `window.history.replaceState` fires
 * no event, so a hook that writes calls `notifyAddressChange` and every hook mounted on the page,
 * whichever component it serves, reads the address again. Back and forward arrive as `popstate`.
 *
 * Only the functions touch `window`, so importing the module on a server is safe.
 */

const writeListeners = new Set<() => void>();

/** `useSyncExternalStore`'s `subscribe`: `popstate`, and every write made through this module. */
function subscribeToAddress(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  writeListeners.add(onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    writeListeners.delete(onChange);
  };
}

/**
 * Replaces the current history entry's query with `search` and tells every subscriber. Replaced,
 * not pushed: the back button leaves the page, not the last filter changed.
 */
function replaceSearch(search: URLSearchParams) {
  const url = new URL(window.location.href);
  url.search = search.toString();
  window.history.replaceState(window.history.state, "", url);
  writeListeners.forEach((listener) => listener());
}

export { replaceSearch, subscribeToAddress };
