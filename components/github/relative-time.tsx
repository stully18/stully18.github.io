"use client";

import { useSyncExternalStore } from "react";
import { formatDate, formatRelative } from "./format";

function subscribe(onChange: () => void) {
  const timer = setInterval(onChange, 60_000);
  return () => clearInterval(timer);
}

/**
 * The static page can be served long after it was built, so the server renders the exact
 * date and the browser swaps in the relative wording after hydration.
 */
export function RelativeTime({ iso, className }: { iso: string; className?: string }) {
  const label = useSyncExternalStore(
    subscribe,
    () => formatRelative(iso),
    () => formatDate(iso),
  );
  return (
    <time dateTime={iso} title={formatDate(iso)} className={className}>
      {label}
    </time>
  );
}
