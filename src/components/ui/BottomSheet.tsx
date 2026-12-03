"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

type BottomSheetProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  /** Sticky area at the bottom, e.g. the "Add to basket · ₦2,500" button. */
  footer?: ReactNode;
  /**
   * Media mode: no title bar and no side padding, so content (a photo) runs edge to edge;
   * a round close button floats over the top-right corner. `title` stays as the accessible name.
   */
  media?: boolean;
  /** When false (e.g. while a payment is processing) Esc, the backdrop and the close button do nothing. */
  dismissible?: boolean;
};

/**
 * Mobile: slides up from the bottom. Desktop (md+): centred modal.
 * Built on the native <dialog> element, which provides focus trapping, Esc to close,
 * inert background and correct screen-reader semantics without extra libraries.
 */
export function BottomSheet({ open, onClose, title, children, footer, media = false, dismissible = true }: BottomSheetProps) {
  const ref = useRef<HTMLDialogElement>(null);

  // Touch devices (iOS Safari especially) ignore `overflow: hidden` on the page, so while the sheet
  // is open the body is pinned in place at the current scroll position and restored on close.
  // Desktop keeps the CSS-only lock in globals.css (pinning there can shift the layout sideways).
  useEffect(() => {
    if (!open || !window.matchMedia("(pointer: coarse)").matches) return;
    const y = window.scrollY;
    const body = document.body;
    const saved = { position: body.style.position, top: body.style.top, left: body.style.left, right: body.style.right };
    body.style.position = "fixed";
    body.style.top = `-${y}px`;
    body.style.left = "0";
    body.style.right = "0";
    return () => {
      Object.assign(body.style, saved);
      window.scrollTo({ top: y, behavior: "instant" });
    };
  }, [open]);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onClose={onClose}
      onCancel={(e) => {
        if (!dismissible) e.preventDefault(); // Esc
      }}
      // Clicking the backdrop (the dialog element itself, outside the panel) closes it.
      onClick={(e) => {
        if (dismissible && e.target === e.currentTarget) onClose();
      }}
      className="sheet outline-none m-0 mt-auto max-h-[90dvh] w-full max-w-none rounded-t-sheet bg-white p-0 text-neutral-1000 backdrop:bg-neutral-1000/50 md:m-auto md:max-w-lg md:rounded-sheet"
    >
      <div className={`relative flex max-h-[90dvh] flex-col ${media ? "overflow-hidden rounded-t-sheet md:rounded-sheet" : ""}`}>
        {media ? (
          dismissible && <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute top-3 right-3 z-10 flex size-10 items-center justify-center rounded-full bg-white text-ink shadow-card focus-visible:outline-2 focus-visible:outline-primary-600"
          >
            <X aria-hidden className="size-5" />
          </button>
        ) : (
          <>
            {/* Grab handle: visual cue on mobile only */}
            <div aria-hidden className="mx-auto mt-2 h-1 w-9 shrink-0 rounded-tag bg-neutral-300 md:hidden" />

            <header className="flex shrink-0 items-center justify-between gap-4 px-5 pt-3 pb-2 md:pt-5">
              <h2 className="text-[17px] font-extrabold tracking-tight">{title}</h2>
              {dismissible && (
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close"
                  className="flex size-10 items-center justify-center rounded-control text-neutral-800 focus-visible:outline-2 focus-visible:outline-primary-600"
                >
                  <X aria-hidden className="size-5" />
                </button>
              )}
            </header>
          </>
        )}

        {/* In media mode the scroller takes the initial focus (so the floating close button doesn't
            open with a focus ring); it is still reachable and scrollable by keyboard. */}
        <div
          tabIndex={media ? -1 : undefined}
          autoFocus={media}
          className={`flex-1 overflow-y-auto ${media ? "focus:outline-none" : "px-5 pb-5"}`}
        >
          {children}
        </div>

        {footer && (
          <footer className="shrink-0 border-t border-neutral-200 px-5 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
            {footer}
          </footer>
        )}
      </div>
    </dialog>
  );
}
