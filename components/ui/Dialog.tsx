"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/cn";
import { Button as ConfirmButton, IconButton } from "./Button";
import { XIcon } from "./icons";

/**
 * Modal built on the native <dialog> element, which brings focus trapping,
 * inertness of the page behind it and Esc-to-close for free.
 */
export function Dialog({
  open,
  onClose,
  title,
  description,
  footer,
  className,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  footer?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  if (!open) return null;

  return (
    <dialog
      ref={ref}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        // A click that lands on the dialog element itself is the backdrop.
        if (event.target === ref.current) onClose();
      }}
      aria-labelledby="dialog-title"
      className={cn(
        "m-auto w-[min(100vw-2rem,42rem)] rounded-2xl border border-line bg-card p-0",
        "text-ink shadow-[var(--shadow)] backdrop:bg-[var(--overlay)]",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-4">
        <div className="min-w-0">
          <h2 id="dialog-title" className="text-base font-semibold text-ink">
            {title}
          </h2>
          {description && (
            <p className="mt-0.5 text-[13px] text-ink-muted">{description}</p>
          )}
        </div>
        <IconButton label="Close" size="sm" onClick={onClose} className="-mr-2 -mt-1">
          <XIcon size={18} />
        </IconButton>
      </div>

      <div className="max-h-[65vh] overflow-y-auto px-6 py-5">{children}</div>

      {footer && (
        <div className="flex items-center justify-end gap-2 border-t border-line px-6 py-4">
          {footer}
        </div>
      )}
    </dialog>
  );
}

/** Small yes/no modal for destructive or discard-work decisions. */
export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  destructive = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Dialog
      open={open}
      onClose={onCancel}
      title={title}
      className="w-[min(100vw-2rem,28rem)]"
      footer={
        <>
          <ConfirmButton variant="subtle" onClick={onCancel}>
            {cancelLabel}
          </ConfirmButton>
          <ConfirmButton
            variant={destructive ? "danger" : "primary"}
            onClick={onConfirm}
            className={destructive ? "border-danger" : undefined}
          >
            {confirmLabel}
          </ConfirmButton>
        </>
      }
    >
      <p className="text-sm text-ink-muted">{message}</p>
    </Dialog>
  );
}
