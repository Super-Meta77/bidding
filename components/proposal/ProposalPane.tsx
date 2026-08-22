"use client";

import { useCallback, useDeferredValue, useEffect, useRef } from "react";
import { JobUrlBar } from "@/components/proposal/JobUrlBar";
import { MarkdownEditor } from "@/components/proposal/MarkdownEditor";
import { MarkdownPreview } from "@/components/proposal/MarkdownPreview";
import type { EditorMode } from "@/lib/hooks/useProposalEditor";
import type { BidDraft } from "@/lib/types";

/**
 * Preview mode is a single rendered pane. Edit mode splits it: markdown on the
 * left, the same content rendered live on the right. Saving collapses the two
 * back into one.
 */
export function ProposalPane({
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
  const editorRef = useRef<HTMLTextAreaElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  // Keeps typing responsive on long proposals: React renders the markdown at a
  // lower priority than the keystroke that changed it.
  const deferredMarkdown = useDeferredValue(draft.proposal_md);

  /** Editor drives the preview; one-way, so the two cannot fight each other. */
  const syncPreviewScroll = useCallback((ratio: number) => {
    const node = previewRef.current;
    if (!node) return;
    const scrollable = node.scrollHeight - node.clientHeight;
    if (scrollable > 0) node.scrollTop = ratio * scrollable;
  }, []);

  // Ctrl/Cmd+S saves, Esc leaves edit mode.
  useEffect(() => {
    if (mode !== "edit") return;

    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        onSave();
      } else if (event.key === "Escape") {
        event.preventDefault();
        onDiscard();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mode, onDiscard, onSave]);

  // Put the caret in the proposal as soon as editing starts.
  useEffect(() => {
    if (mode === "edit") editorRef.current?.focus();
  }, [mode]);

  return (
    <section className="flex min-h-0 flex-1 flex-col rounded-xl border border-line bg-card">
      <JobUrlBar
        mode={mode}
        draft={draft}
        dirty={dirty}
        saving={saving}
        onChange={onChange}
        onEdit={onEdit}
        onSave={onSave}
        onDiscard={onDiscard}
      />

      {mode === "preview" ? (
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
          <MarkdownPreview markdown={draft.proposal_md} />
        </div>
      ) : (
        <div className="grid min-h-0 flex-1 grid-rows-2 lg:grid-cols-2 lg:grid-rows-1">
          <div className="flex min-h-0 flex-col border-b border-line lg:border-b-0 lg:border-r">
            <MarkdownEditor
              value={draft.proposal_md}
              onChange={(proposal_md) => onChange({ proposal_md })}
              onScroll={syncPreviewScroll}
              scrollRef={editorRef}
            />
          </div>

          <div className="flex min-h-0 flex-col">
            <div className="flex items-center border-b border-line px-4 py-1.5">
              <span className="text-xs text-ink-subtle">Preview</span>
              {dirty && (
                <span className="ml-auto text-xs text-ink-subtle">
                  Unsaved changes
                </span>
              )}
            </div>
            <div ref={previewRef} className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
              <MarkdownPreview markdown={deferredMarkdown} />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
