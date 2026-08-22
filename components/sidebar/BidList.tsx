"use client";

import { IconButton } from "@/components/ui/Button";
import { TrashIcon } from "@/components/ui/icons";
import { absoluteTime, relativeTime } from "@/lib/date";
import { cn } from "@/lib/cn";
import { snippetOf } from "@/lib/markdown";
import type { Bid } from "@/lib/types";

export function BidList({
  bids,
  selectedId,
  onSelect,
  onRequestDelete,
}: {
  bids: Bid[];
  selectedId: string | null;
  onSelect: (bid: Bid) => void;
  onRequestDelete: (bid: Bid) => void;
}) {
  return (
    <ul className="space-y-1 px-2 pb-4">
      {bids.map((bid) => {
        const active = bid.id === selectedId;
        const snippet = snippetOf(bid.proposal_md);

        return (
          <li key={bid.id} className="group/row relative">
            <button
              type="button"
              onClick={() => onSelect(bid)}
              aria-current={active ? "true" : undefined}
              className={cn(
                "w-full rounded-lg border px-3 py-2.5 text-left transition-colors",
                active
                  ? "border-brand/40 bg-brand-soft"
                  : "border-transparent hover:bg-hover",
              )}
            >
              <span
                className={cn(
                  "block truncate pr-6 text-sm font-medium",
                  active ? "text-ink" : "text-ink",
                )}
              >
                {bid.job_title || "Untitled proposal"}
              </span>
              <span className="mt-0.5 block truncate text-[13px] text-ink-muted">
                {snippet || "No proposal text yet"}
              </span>
              <span
                className="mt-1 block text-xs text-ink-subtle"
                title={absoluteTime(bid.updated_at)}
              >
                {relativeTime(bid.updated_at)}
              </span>
            </button>

            <IconButton
              label={`Delete ${bid.job_title || "proposal"}`}
              size="sm"
              variant="danger"
              onClick={() => onRequestDelete(bid)}
              className={cn(
                "absolute right-1.5 top-1.5 opacity-0 transition-opacity",
                "group-hover/row:opacity-100 focus-visible:opacity-100",
              )}
            >
              <TrashIcon size={15} />
            </IconButton>
          </li>
        );
      })}
    </ul>
  );
}
