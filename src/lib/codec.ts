import type { Line } from "./schema";
import { parseWorkload } from "./schema";

/** Share URLs carry the workload itself, so no database is needed for reports. */
export function encodeWorkload(lines: Line[]): string {
  const json = JSON.stringify(lines);
  return btoa(unescape(encodeURIComponent(json)))
    .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeWorkload(d: string | undefined): Line[] | null {
  if (!d || d.length > 8000) return null;
  try {
    const b64 = d.replace(/-/g, "+").replace(/_/g, "/");
    const json = decodeURIComponent(escape(atob(b64)));
    const parsed = parseWorkload(JSON.parse(json));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
