/** Reads ?page= from the address, and falls back to the first page. */
export function readPage(params: URLSearchParams) {
  const page = Number(params.get("page"));
  return Number.isInteger(page) && page >= 1 && page <= 1000 ? page : 1;
}

/** Reads ?search= from the address. The server takes 80 characters at most. */
export const readSearch = (params: URLSearchParams) => params.get("search")?.trim().slice(0, 80) ?? "";

/** Changes the filters in the address without loading the page again. */
export function setFilter(changes: Record<string, string>, { replace = false } = {}) {
  const { pathname, search } = window.location;
  const params = new URLSearchParams(search);
  for (const [name, value] of Object.entries(changes)) {
    if (value) params.set(name, value);
    else params.delete(name);
  }
  // A new filter starts at the first page.
  params.delete("page");
  const address = params.size ? `${pathname}?${params}` : pathname;
  if (replace) window.history.replaceState(null, "", address);
  else window.history.pushState(null, "", address);
}
