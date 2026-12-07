"use client";

import { useRef, type ReactNode } from "react";

/** shows children inline; click opens them full-width in a modal dialog */
export function Expandable({ children, label }: { children: ReactNode; label: string }) {
  const ref = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button
        type="button"
        onClick={() => ref.current?.showModal()}
        aria-label={`Expand diagram: ${label}`}
        className="block w-full cursor-zoom-in"
      >
        {children}
      </button>
      <dialog
        ref={ref}
        aria-label={label}
        onClick={(e) => {
          // a click on the backdrop lands on the dialog itself
          if (e.target === ref.current) ref.current.close();
        }}
        className="m-auto w-[min(96vw,1500px)] max-w-none rounded-2xl border border-line bg-paper p-0 text-ink backdrop:bg-black/60"
      >
        <div className="flex justify-end border-b border-line px-3 py-2">
          <button
            type="button"
            onClick={() => ref.current?.close()}
            className="rounded-md px-2 py-1 font-mono text-xs text-ink-soft hover:bg-paper-warm"
          >
            close ✕
          </button>
        </div>
        <div className="p-4">{children}</div>
      </dialog>
    </>
  );
}
