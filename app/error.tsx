"use client";

import { ErrorPanel } from "@/components/ErrorPanel";

// Replaces Next's built-in error page, whose inline styles force a black body in
// OS dark mode and stay in the document after navigating away.
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  return <ErrorPanel error={error} retry={retry} />;
}
