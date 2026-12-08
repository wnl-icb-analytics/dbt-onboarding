import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found" };

// Replaces Next's built-in 404, whose inline styles force a black body in OS dark
// mode and stay in the document after client-side navigation away.
export default function NotFound() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-24">
      <p className="font-mono text-sm text-flame-deep">404</p>
      <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink">
        Page not found
      </h1>
      <p className="mt-4 leading-relaxed text-ink-soft">
        This page doesn&apos;t exist or has moved. Search with Ctrl K, or start from one of these.
      </p>
      <ul className="mt-6 flex flex-wrap gap-3 text-sm">
        {[
          ["/", "Home"],
          ["/learn", "The guide"],
          ["/courses", "Courses"],
          ["/models", "Model docs"],
        ].map(([href, label]) => (
          <li key={href}>
            <Link
              href={href}
              className="inline-block rounded-lg border border-line bg-paper px-3 py-1.5 text-ink transition hover:border-flame hover:text-flame-deep"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
