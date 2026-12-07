"use client";

import Link from "next/link";
import { useEffect } from "react";

/** site-styled body for error boundaries, so Next's default error styles never load */
export function ErrorPanel({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto max-w-2xl px-6 py-24">
      <p className="font-mono text-sm text-flame-deep">Error</p>
      <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink">
        Something went wrong
      </h1>
      <p className="mt-4 leading-relaxed text-ink-soft">
        This page hit an error while loading. Try again, or head back to the start.
      </p>
      <div className="mt-6 flex flex-wrap gap-3 text-sm">
        <button
          type="button"
          onClick={() => retry()}
          className="rounded-lg border border-flame bg-flame px-3 py-1.5 font-medium text-white transition hover:bg-flame-deep"
        >
          Try again
        </button>
        <Link
          href="/"
          className="inline-block rounded-lg border border-line bg-paper px-3 py-1.5 text-ink transition hover:border-flame hover:text-flame-deep"
        >
          Home
        </Link>
      </div>
    </main>
  );
}
