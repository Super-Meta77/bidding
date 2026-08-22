"use client";

import { useEffect, useState } from "react";
import { Button, IconButton } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { CheckIcon, CopyIcon, ExternalLinkIcon } from "@/components/ui/icons";
import type { BidDraft } from "@/lib/types";
import type { EditorMode } from "@/lib/hooks/useProposalEditor";

/**
 * The row above the proposal: what job this is for on the left, the Edit and
 * Save controls on the right.
 */
export function JobUrlBar({
  mode,
  draft,
  dirty,
  saving,
  onChange,
  onEdit,
  onSave,
  onDiscard,
}: {
  mode: EditorMode;
  draft: BidDraft;
  dirty: boolean;
  saving: boolean;
  onChange: (patch: Partial<BidDraft>) => void;
  onEdit: () => void;
  onSave: () => void;
  onDiscard: () => void;
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copyUrl() {
    try {
      await navigator.clipboard.writeText(draft.job_url);
      setCopied(true);
    } catch {
      // Clipboard blocked — the URL is still visible and selectable.
    }
  }

  const editing = mode === "edit";

  return (
    <div className="flex flex-wrap items-start gap-x-4 gap-y-3 border-b border-line px-5 py-3">
      <div className="min-w-0 flex-1">
        {editing ? (
          <div className="space-y-2">
            <Input
              value={draft.job_title}
              onChange={(event) => onChange({ job_title: event.target.value })}
              placeholder="Job title"
              aria-label="Job title"
              className="h-9 font-medium"
            />
            <Input
              value={draft.job_url}
              onChange={(event) => onChange({ job_url: event.target.value })}
              placeholder="https://www.upwork.com/jobs/…"
              aria-label="Job URL"
              inputMode="url"
              className="h-9 font-mono text-[13px]"
            />
          </div>
        ) : (
          <>
            <h2 className="truncate text-[15px] font-semibold text-ink">
              {draft.job_title || "Untitled proposal"}
            </h2>
            <div className="mt-0.5 flex min-w-0 items-center gap-1">
              {draft.job_url ? (
                <>
                  <a
                    href={draft.job_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="truncate text-[13px] text-brand-link hover:underline"
                    title={draft.job_url}
                  >
                    {draft.job_url}
                  </a>
                  <ExternalLinkIcon
                    size={13}
                    className="shrink-0 text-ink-subtle"
                    aria-hidden="true"
                  />
                  <IconButton
                    label={copied ? "Job URL copied" : "Copy job URL"}
                    size="sm"
                    onClick={copyUrl}
                    className="h-7 w-7"
                  >
                    {copied ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
                  </IconButton>
                </>
              ) : (
                <span className="text-[13px] text-ink-subtle">
                  No job URL yet — add one from Edit.
                </span>
              )}
            </div>
          </>
        )}
      </div>

      <div className="flex items-center gap-2">
        {editing && dirty && (
          <Button variant="ghost" size="sm" onClick={onDiscard}>
            Discard
          </Button>
        )}
        <Button variant="outline" size="sm" onClick={onEdit} disabled={editing}>
          Edit
        </Button>
        <Button size="sm" onClick={onSave} loading={saving} disabled={!editing}>
          Save
        </Button>
      </div>
    </div>
  );
}
