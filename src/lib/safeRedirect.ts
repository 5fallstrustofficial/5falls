/**
 * Returns `next` only if it is a path on this site, otherwise "/dashboard".
 * Parsing as a URL also rejects "//host", "/\\host" and tab/newline tricks.
 */
export function resolveSafeRedirect(next: string | null): string {
  if (!next || !next.startsWith("/")) return "/dashboard";
  const base = "http://internal.invalid";
  const url = new URL(next, base);
  if (url.origin !== base || url.pathname.startsWith("//")) return "/dashboard";
  return url.pathname + url.search + url.hash;
}
