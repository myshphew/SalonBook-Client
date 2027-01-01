/** Reads ?page= from the address, and falls back to the first page. */
export function readPage(params: URLSearchParams) {
  const page = Number(params.get("page"));
  return Number.isInteger(page) && page >= 1 && page <= 1000 ? page : 1;
}
