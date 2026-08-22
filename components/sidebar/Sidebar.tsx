"use client";

import { useMemo, useState } from "react";
import { signOut } from "@/app/auth/actions";
import { BidList } from "@/components/sidebar/BidList";
import { ThemeToggle } from "@/components/header/ThemeToggle";
import { Button, IconButton } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { PlusIcon, SearchIcon, XIcon } from "@/components/ui/icons";
import { stripMarkdown } from "@/lib/markdown";
import type { Bid } from "@/lib/types";

/** Case-insensitive match across title, proposal body and job URL. */
function matches(bid: Bid, needle: string) {
  const haystack = `${bid.job_title} ${bid.job_url} ${stripMarkdown(bid.proposal_md)}`;
  return haystack.toLowerCase().includes(needle);
}

export function Sidebar({
  bids,
  creating,
  selectedId,
  email,
  onSelect,
  onCreate,
  onRequestDelete,
}: {
  bids: Bid[];
  creating: boolean;
  selectedId: string | null;
  email: string;
  onSelect: (bid: Bid) => void;
  onCreate: () => void;
  onRequestDelete: (bid: Bid) => void;
}) {
  const [query, setQuery] = useState("");

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return bids;
    return bids.filter((bid) => matches(bid, needle));
  }, [bids, query]);

  return (
    <aside className="flex h-full w-full flex-col border-r border-line bg-surface">
      <div className="flex items-center gap-2 px-4 pt-4">
        <span
          aria-hidden="true"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand text-[13px] font-semibold text-on-brand"
        >
          B
        </span>
        <h1 className="flex-1 truncate text-sm font-semibold text-ink">
          Upwork Bidding
        </h1>
        <Button
          size="sm"
          onClick={onCreate}
          loading={creating}
          className="gap-1 pl-2.5 pr-3.5"
        >
          {!creating && <PlusIcon size={15} />}
          New
        </Button>
      </div>

      <div className="relative px-4 py-3">
        <SearchIcon
          size={16}
          className="pointer-events-none absolute left-7 top-1/2 -translate-y-1/2 text-ink-subtle"
        />
        <Input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search proposals"
          aria-label="Search proposals"
          className="bg-card pl-9 pr-9 [&::-webkit-search-cancel-button]:appearance-none"
        />
        {query && (
          <IconButton
            label="Clear search"
            size="sm"
            onClick={() => setQuery("")}
            className="absolute right-5 top-1/2 h-7 w-7 -translate-y-1/2"
          >
            <XIcon size={14} />
          </IconButton>
        )}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {visible.length === 0 ? (
          <p className="px-4 py-6 text-[13px] leading-relaxed text-ink-muted">
            {bids.length === 0
              ? "No proposals yet. Hit New to write your first one."
              : `No proposals match “${query.trim()}”.`}
          </p>
        ) : (
          <BidList
            bids={visible}
            selectedId={selectedId}
            onSelect={onSelect}
            onRequestDelete={onRequestDelete}
          />
        )}
      </div>

      <div className="flex items-center gap-1 border-t border-line px-3 py-2.5">
        <span className="min-w-0 flex-1 truncate text-xs text-ink-muted" title={email}>
          {email}
        </span>
        <ThemeToggle size="sm" />
        <form action={signOut}>
          <Button type="submit" variant="ghost" size="sm" className="px-2.5">
            Sign out
          </Button>
        </form>
      </div>
    </aside>
  );
}
