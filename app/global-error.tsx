"use client";

import "./globals.css";
import { ErrorPanel } from "@/components/ErrorPanel";
import { THEME_SCRIPT } from "@/components/ThemeToggle";

// Replaces the root layout when it fails, so it brings its own html, body,
// styles and theme script instead of Next's default dark-mode-forcing page.
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en" suppressHydrationWarning className="h-full antialiased">
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="grain min-h-full">
        <ErrorPanel error={error} retry={retry} />
      </body>
    </html>
  );
}
